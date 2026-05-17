import { create } from 'zustand'

import { getAccessToken, get as apiGet } from '../api/http'
import { queryClient } from '../api/queryClient'
import { setTenantIdForRequests } from '../api/tenantRequestContext'

// --- Types aligned with backend `users.Tenant` / `users.TenantMembership` (API subsets) ---

/** Mirrors `users.Tenant`; `/api/v1/me/` may only return id, code, name, is_active. */
export interface Tenant {
  id: number
  code: string
  name: string
  is_active: boolean
  address?: string
  contact_name?: string
  contact_phone?: string
  contact_email?: string
  primary_admin?: number | null
  subscription_starts_at?: string | null
  subscription_expires_at?: string | null
  max_members?: number
  storage_quota_mb?: number
  storage_used_mb?: number
  locked_reason?: string
}

/** `MembershipStatus` on `users.TenantMembership`. */
export type TenantMembershipStatus = 'invited' | 'active' | 'suspended'

/** Shape under `MeSerializer.memberships` when `user_kind === 'tenant'`. */
export interface TenantMembership {
  id: number
  user?: number
  tenant: Tenant
  status: TenantMembershipStatus
  title: string
  department?: number | null
  reports_to?: number | null
  invited_by?: number | null
  roles?: unknown[]
}

/** Subset of `/api/v1/me/` used to build the tenant list (matches `MeSerializer`). */
export interface MeTenantsPayload {
  user_kind: 'platform' | 'tenant'
  default_tenant: Tenant | null
  memberships: TenantMembership[]
}

const TENANT_ID_CLAIM = 'tenant_id'

function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const segment = token.split('.')[1]
    if (!segment) {
      return null
    }
    const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const json = atob(padded)
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

export function parseTenantIdFromAccessToken(token: string | null | undefined): number | null {
  if (!token) {
    return null
  }
  const payload = parseJwtPayload(token)
  if (!payload) {
    return null
  }
  const raw = payload[TENANT_ID_CLAIM]
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw
  }
  if (typeof raw === 'string' && /^\d+$/.test(raw)) {
    return Number(raw)
  }
  return null
}

function normalizeTenant(row: Tenant): Tenant {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    is_active: row.is_active,
    ...(row.address !== undefined ? { address: row.address } : {}),
    ...(row.contact_name !== undefined ? { contact_name: row.contact_name } : {}),
    ...(row.contact_phone !== undefined ? { contact_phone: row.contact_phone } : {}),
    ...(row.contact_email !== undefined ? { contact_email: row.contact_email } : {}),
    ...(row.primary_admin !== undefined ? { primary_admin: row.primary_admin } : {}),
    ...(row.subscription_starts_at !== undefined ? { subscription_starts_at: row.subscription_starts_at } : {}),
    ...(row.subscription_expires_at !== undefined ? { subscription_expires_at: row.subscription_expires_at } : {}),
    ...(row.max_members !== undefined ? { max_members: row.max_members } : {}),
    ...(row.storage_quota_mb !== undefined ? { storage_quota_mb: row.storage_quota_mb } : {}),
    ...(row.storage_used_mb !== undefined ? { storage_used_mb: row.storage_used_mb } : {}),
    ...(row.locked_reason !== undefined ? { locked_reason: row.locked_reason } : {}),
  }
}

function collectTenantsFromMe(me: MeTenantsPayload): Tenant[] {
  const byId = new Map<number, Tenant>()
  if (me.default_tenant) {
    byId.set(me.default_tenant.id, normalizeTenant(me.default_tenant))
  }
  if (me.user_kind === 'tenant' && Array.isArray(me.memberships)) {
    for (const m of me.memberships) {
      if (m.tenant) {
        byId.set(m.tenant.id, normalizeTenant(m.tenant))
      }
    }
  }
  return [...byId.values()].sort((a, b) => a.id - b.id)
}

function resolveTenantIdAfterFetch(
  me: MeTenantsPayload,
  tenants: Tenant[],
  previousId: number | null,
): number | null {
  const fromJwt = parseTenantIdFromAccessToken(getAccessToken())

  if (previousId != null && tenants.some((t) => t.id === previousId)) {
    return previousId
  }
  if (me.default_tenant && tenants.some((t) => t.id === me.default_tenant!.id)) {
    return me.default_tenant.id
  }
  if (fromJwt != null && tenants.some((t) => t.id === fromJwt)) {
    return fromJwt
  }
  return tenants[0]?.id ?? null
}

type TenantStoreState = {
  tenants: Tenant[]
  currentTenantId: number | null
  fetchTenants: () => Promise<void>
  /** Same HTTP load as `fetchTenants`, but reuses an existing `/api/v1/me/` payload (e.g. from `fetchMe`). */
  hydrateTenantsFromMe: (me: MeTenantsPayload) => void
  switchTenant: (tenantId: number) => void
  /** Clear list, selection, and `X-Tenant-Id`; call on logout or 401. */
  resetTenantContext: () => void
  /**
   * Call after login or when access token is replaced without reloading the page.
   * - If `tenants` is still empty: align with JWT `tenant_id` (see `RBACTokenObtainPairSerializer`).
   * If list is loaded: keep the current selection when it is still valid (so `switchTenant` survives token refresh);
   * otherwise fall back to JWT if it appears in the list, then first tenant.
   */
  syncTenantFromAccessToken: () => void
}

const bootstrapTenantId = parseTenantIdFromAccessToken(getAccessToken())
setTenantIdForRequests(bootstrapTenantId)

export const useTenantStore = create<TenantStoreState>((set, get) => ({
  tenants: [],
  currentTenantId: bootstrapTenantId,

  syncTenantFromAccessToken: () => {
    const fromJwt = parseTenantIdFromAccessToken(getAccessToken())
    const { tenants, currentTenantId } = get()

    if (tenants.length === 0) {
      set({ currentTenantId: fromJwt })
      setTenantIdForRequests(fromJwt)
      return
    }

    if (currentTenantId != null && tenants.some((t) => t.id === currentTenantId)) {
      setTenantIdForRequests(currentTenantId)
      return
    }

    let next: number | null = null
    if (fromJwt != null && tenants.some((t) => t.id === fromJwt)) {
      next = fromJwt
    } else {
      next = tenants[0]?.id ?? null
    }
    set({ currentTenantId: next })
    setTenantIdForRequests(next)
  },

  fetchTenants: async () => {
    const me = await apiGet<MeTenantsPayload>('/api/v1/me/')
    get().hydrateTenantsFromMe(me)
  },

  hydrateTenantsFromMe: (me: MeTenantsPayload) => {
    const tenants = collectTenantsFromMe(me)
    const previousId = get().currentTenantId
    const currentTenantId = resolveTenantIdAfterFetch(me, tenants, previousId)
    set({ tenants, currentTenantId })
    setTenantIdForRequests(currentTenantId)
  },

  resetTenantContext: () => {
    set({ tenants: [], currentTenantId: null })
    setTenantIdForRequests(null)
  },

  switchTenant: (tenantId: number) => {
    const { tenants } = get()
    if (tenants.length > 0 && !tenants.some((t) => t.id === tenantId)) {
      throw new Error(`Tenant ${tenantId} is not in the accessible tenant list`)
    }
    set({ currentTenantId: tenantId })
    setTenantIdForRequests(tenantId)
    void queryClient.invalidateQueries({ predicate: () => true })
  },
}))
