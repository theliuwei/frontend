import type { FieldOption } from '../components/admin-table'
import i18n from '../i18n'
import { get } from './http'

interface DrfPage<T> {
  count: number
  results: T[]
}

type OptionValue = string | number | boolean

export const searchableSelectProps = {
  showSearch: true,
  allowClear: true,
  filterOption: false,
}

const normalizeList = <T,>(data: T[] | DrfPage<T>) => (Array.isArray(data) ? data : data.results)

const loadOptions = async <T,>(
  url: string,
  keyword: string | undefined,
  getValue: (item: T) => OptionValue,
  getLabel: (item: T) => string,
  params?: Record<string, unknown>,
): Promise<FieldOption[]> => {
  const data = await get<T[] | DrfPage<T>>(url, {
    params: {
      ...params,
      search: keyword?.trim() || undefined,
      page: 1,
      page_size: 50,
    },
  })

  return normalizeList(data).map((item) => ({
    label: getLabel(item),
    value: getValue(item),
  }))
}

interface TenantOptionRow {
  id: number
  name: string
  code: string
}

interface UserOptionRow {
  id: number
  username: string
  email?: string
}

interface DepartmentOptionRow {
  id: number
  name: string
}

interface MembershipOptionRow {
  id: number
  user_display?: string | null
  title?: string
}

interface RoleOptionRow {
  id: number
  name: string
  code: string
}

interface PermissionOptionRow {
  id: number
  name: string
  code: string
}

interface ProductCategoryOptionRow {
  id: number
  name: string
  brand_detail?: { name: string } | null
}

interface BrandOptionRow {
  id: number
  name: string
  slug: string
}

interface ProductOptionRow {
  id: number
  name: string
  sku?: string | null
}

interface CustomerOptionRow {
  id: number
  name: string
  company_name: string
}

interface InquiryOptionRow {
  id: number
  subject: string
}

interface NavMenuItemOptionRow {
  id: number
  title: string
  path: string
}

interface TenantSiteOptionRow {
  id: number
  tenant_display?: string | null
  site_name: string
  domain: string
}

interface TenantSiteNavItemOptionRow {
  id: number
  title: string
  language?: string
  site_display?: string | null
}

interface TenantPartnerCompanyOptionRow {
  id: number
  name: string
  short_name?: string
  tenant_display?: string | null
}

interface TenantSitePartnerShowcaseBlockOptionRow {
  id: number
  column_heading: string
  site_display?: string | null
}

export const tenantOptions = (keyword?: string) =>
  loadOptions<TenantOptionRow>(
    '/api/v1/tenants/',
    keyword,
    (item) => item.id,
    (item) => `${item.name}（${item.code}）`,
  )

export const userOptions = (keyword?: string) =>
  loadOptions<UserOptionRow>(
    '/api/v1/accounts/',
    keyword,
    (item) => item.id,
    (item) => (item.email ? `${item.username}（${item.email}）` : item.username),
  )

export const departmentOptions = (keyword?: string) =>
  loadOptions<DepartmentOptionRow>(
    '/api/v1/departments/',
    keyword,
    (item) => item.id,
    (item) => item.name,
  )

export const membershipOptions = (keyword?: string) =>
  loadOptions<MembershipOptionRow>(
    '/api/v1/tenant-memberships/',
    keyword,
    (item) => item.id,
    (item) =>
      [item.user_display, item.title].filter(Boolean).join(' / ') ||
      i18n.t('common:member.fallbackLabel', { id: item.id }),
  )

export const roleOptions = (keyword?: string) =>
  loadOptions<RoleOptionRow>(
    '/api/v1/roles/',
    keyword,
    (item) => item.id,
    (item) => `${item.name}（${item.code}）`,
  )

export const permissionOptions = (keyword?: string) =>
  loadOptions<PermissionOptionRow>(
    '/api/v1/permissions/',
    keyword,
    (item) => item.id,
    (item) => `${item.name}（${item.code}）`,
  )

export const productCategoryOptions = (keyword?: string, params?: Record<string, unknown>) =>
  loadOptions<ProductCategoryOptionRow>(
    '/api/v1/admin-product-categories/',
    keyword,
    (item) => item.id,
    (item) => (item.brand_detail?.name ? `${item.name}（${item.brand_detail.name}）` : item.name),
    params,
  )

/** 公开品牌列表（启用），用于独立站类目等需非 Django Admin 的场景 */
export const activeBrandOptions = (keyword?: string) =>
  loadOptions<BrandOptionRow>(
    '/api/v1/brands/',
    keyword,
    (item) => item.id,
    (item) => `${item.name}（${item.slug}）`,
  )

/** 独立站类目（RBAC site_category.*），租户运营可维护 */
export const tenantSiteProductCategoryOptions = (keyword?: string, params?: Record<string, unknown>) =>
  loadOptions<ProductCategoryOptionRow>(
    '/api/v1/tenant-site-product-categories/',
    keyword,
    (item) => item.id,
    (item) => (item.brand_detail?.name ? `${item.name}（${item.brand_detail.name}）` : item.name),
    params,
  )

export const productOptions = (keyword?: string) =>
  loadOptions<ProductOptionRow>(
    '/api/v1/admin-products/',
    keyword,
    (item) => item.id,
    (item) => (item.sku ? `${item.name}（${item.sku}）` : item.name),
  )

export const tenantSiteProductOptions = (keyword?: string) =>
  loadOptions<ProductOptionRow>(
    '/api/v1/tenant-site-products/',
    keyword,
    (item) => item.id,
    (item) => (item.sku ? `${item.name}（${item.sku}）` : item.name),
  )

export const customerOptions = (keyword?: string) =>
  loadOptions<CustomerOptionRow>(
    '/api/v1/customers/',
    keyword,
    (item) => item.id,
    (item) => item.company_name || item.name,
  )

export const inquiryOptions = (keyword?: string) =>
  loadOptions<InquiryOptionRow>(
    '/api/v1/inquiries/',
    keyword,
    (item) => item.id,
    (item) => item.subject,
  )

export const navMenuItemOptions = (keyword?: string) =>
  loadOptions<NavMenuItemOptionRow>(
    '/api/v1/nav-menu-items/',
    keyword,
    (item) => item.id,
    (item) => (item.path ? `${item.title}（${item.path}）` : item.title),
  )

export const tenantSiteOptions = (keyword?: string) =>
  loadOptions<TenantSiteOptionRow>(
    '/api/v1/tenant-sites/',
    keyword,
    (item) => item.id,
    (item) => item.site_name || item.domain || item.tenant_display || `Site #${item.id}`,
  )

export const tenantSiteNavItemOptions = (keyword?: string, params?: { site?: number; language?: string }) =>
  loadOptions<TenantSiteNavItemOptionRow>(
    '/api/v1/tenant-site-nav-items/',
    keyword,
    (item) => item.id,
    (item) => (item.site_display ? `${item.title}（${item.site_display}）` : item.title),
    {
      ...(typeof params?.site === 'number' && params.site > 0 ? { site: params.site } : {}),
      ...(params?.language?.trim() ? { language: params.language.trim() } : {}),
    },
  )

export const tenantPartnerCompanyOptions = (keyword?: string) =>
  loadOptions<TenantPartnerCompanyOptionRow>(
    '/api/v1/tenant-partner-companies/',
    keyword,
    (item) => item.id,
    (item) => item.short_name || item.name || item.tenant_display || `Partner #${item.id}`,
  )

export const tenantSitePartnerShowcaseBlockOptions = (
  keyword?: string,
  params?: { site?: number },
) =>
  loadOptions<TenantSitePartnerShowcaseBlockOptionRow>(
    '/api/v1/tenant-site-partner-showcase-blocks/',
    keyword,
    (item) => item.id,
    (item) =>
      item.site_display ? `${item.column_heading}（${item.site_display}）` : item.column_heading,
    {
      ...(typeof params?.site === 'number' && params.site > 0 ? { site: params.site } : {}),
    },
  )
