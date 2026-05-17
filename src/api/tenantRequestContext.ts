/** Request-scoped tenant id for Axios; kept separate from Zustand to avoid import cycles. */

let tenantIdForRequests: number | null = null

export const setTenantIdForRequests = (id: number | null): void => {
  tenantIdForRequests = id
}

export const getTenantIdForRequests = (): number | null => tenantIdForRequests
