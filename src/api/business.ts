import { createEntityApi } from '../components/admin-table'

export interface TenantRow {
  id: number
  created_at?: string
  updated_at?: string
  name: string
  code: string
  address: string
  contact_name: string
  contact_phone: string
  contact_email: string
  primary_admin: number | null
  primary_admin_display?: string | null
  is_active: boolean
  subscription_starts_at: string | null
  subscription_expires_at: string | null
  max_members: number
  storage_quota_mb: number
  storage_used_mb: number
  locked_reason: string
  is_subscription_expired?: boolean
  active_member_count?: number
}

export interface TenantMembershipRow {
  id: number
  created_at?: string
  updated_at?: string
  user: number
  tenant: number
  user_display?: string | null
  tenant_display?: string | null
  status: 'invited' | 'active' | 'suspended'
  title: string
  department: number | null
  reports_to: number | null
  invited_by: number | null
  department_display?: string | null
  reports_to_display?: string | null
  invited_by_display?: string | null
  roles: number[]
  roles_display?: string[]
}

export interface DepartmentRow {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number
  name: string
  parent: number | null
  manager: number | null
  sort_order: number
  is_active: boolean
}

export interface ProductRow {
  id: number
  created_at?: string
  updated_at?: string
  sku: string | null
  name: string
  localized_name?: string | null
  slug: string
  summary: string
  localized_summary?: string | null
  description: string
  localized_description?: string | null
  cover_image_url: string
  video_url: string
  attributes: Record<string, unknown>
  origin_country: string
  source_url: string
  external_id: string
  status: 'draft' | 'active' | 'archived'
  sort_order: number
  category: number
  category_display?: string | null
  partner_company: number | null
  partner_company_display?: string | null
  brand?: { id: number; name: string; slug: string }
}

export interface ProductCategoryRow {
  id: number
  created_at?: string
  updated_at?: string
  brand: number
  brand_detail?: { id: number; name: string; slug: string } | null
  partner_company: number | null
  partner_company_display?: string | null
  parent: number | null
  parent_display?: string | null
  name: string
  localized_name?: string
  slug: string
  description: string
  localized_description?: string
  external_slug: string
  sort_order: number
  is_active: boolean
}

export interface CustomerRow {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number
  tenant_display?: string | null
  company_name: string
  contact_person: string
  country: string
  email: string
  phone: string
  address: string
  tax_number: string
  credit_limit: string
  currency: 'USD' | 'EUR' | 'CNY'
  is_active: boolean
}

export interface InquiryRow {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number
  tenant_display?: string | null
  customer: number | null
  customer_display?: string | null
  subject: string
  product_name: string
  message: string
  country: string
  source: string
  status: 'new' | 'contacted' | 'quoted' | 'won' | 'invalid'
  assignee: number | null
  assignee_display?: string | null
}

export interface QuotationRow {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number
  tenant_display?: string | null
  customer: number | null
  customer_display?: string | null
  inquiry: number | null
  inquiry_display?: string | null
  quote_no: string
  currency: string
  total_amount: string
  trade_term: string
  status: 'draft' | 'sent' | 'confirmed' | 'won' | 'lost'
  valid_until: string | null
  owner: number | null
  owner_display?: string | null
}

export interface VATRateRow {
  id: number
  created_at?: string
  updated_at?: string
  country_code: string
  name: string
  rate: string
  is_price_included_default: boolean
  effective_from: string
  effective_to: string | null
  is_active: boolean
}

export interface ConsentLogRow {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number | null
  tenant_display?: string | null
  user: number | null
  user_display?: string | null
  consent_type: 'cookie' | 'privacy_policy' | 'marketing' | 'terms'
  action: 'accepted' | 'revoked' | 'updated'
  policy_version: string
  ip_address: string | null
  user_agent: string
  metadata: Record<string, unknown>
}

export interface ProductTranslationRow {
  id: number
  created_at?: string
  updated_at?: string
  product: number
  product_display?: string | null
  language: string
  name: string
  summary: string
  description: string
  seo_title: string
  seo_description: string
}

export interface ProductCategoryTranslationRow {
  id: number
  created_at?: string
  updated_at?: string
  category: number
  category_display?: string | null
  language: string
  name: string
  description: string
  seo_title: string
  seo_description: string
}

export interface TenantSiteRow {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number
  tenant_display?: string | null
  domain: string
  site_name: string
  logo_url: string
  default_language: string
  default_currency: string
  footer_privacy_policy_url?: string
  footer_tagline?: string
  footer_copyright?: string
  contact_address?: string
  contact_phone?: string
  contact_email?: string
  about_title?: string
  about_intro?: string
  about_body?: string
  is_active: boolean
}

export interface TenantSiteNavItemTranslationRow {
  id?: number
  language: string
  title: string
  subtitle?: string
}

export interface TenantSiteNavItemRow {
  id: number
  created_at?: string
  updated_at?: string
  site: number
  site_display?: string | null
  parent: number | null
  parent_display?: string | null
  partner_company: number | null
  partner_company_display?: string | null
  title: string
  language: string
  i18n_titles?: TenantSiteNavItemTranslationRow[]
  location: 'header' | 'footer' | 'mobile'
  target_type: 'home' | 'page' | 'product_category' | 'product' | 'external_url' | 'custom_path'
  target_value: string
  icon: string
  open_in_new_tab: boolean
  sort_order: number
  is_visible: boolean
}

export interface TenantSiteHeroSlideRow {
  id: number
  created_at?: string
  updated_at?: string
  site: number
  site_display?: string | null
  language: string
  image_url: string
  title: string
  subtitle: string
  link_url: string
  open_in_new_tab: boolean
  sort_order: number
  is_visible: boolean
}

export interface TenantSiteHomeSpotlightRow {
  id: number
  created_at?: string
  updated_at?: string
  site: number
  site_display?: string | null
  product: number | null
  product_display?: string | null
  supplier_page_url: string
  spotlight_image_url: string
  spotlight_display_name: string
  sort_order: number
  is_visible: boolean
}

export interface TenantSiteFeaturedCardRow {
  id: number
  created_at?: string
  updated_at?: string
  site: number
  site_display?: string | null
  product: number | null
  product_display?: string | null
  product_detail_url: string
  card_image_url: string
  card_title: string
  card_summary: string
  /** hot / new / empty — storefront landing ribbon (optional). */
  card_badge?: string
  sort_order: number
  is_visible: boolean
}

export interface TenantSitePartnerShowcaseBlockRow {
  id: number
  created_at?: string
  updated_at?: string
  site: number
  site_display?: string | null
  partner_company: number | null
  partner_company_display?: string | null
  column_heading: string
  supplier_page_url: string
  product_count_label: string
  sort_order: number
  is_visible: boolean
}

export interface TenantSitePartnerShowcaseItemRow {
  id: number
  created_at?: string
  updated_at?: string
  block: number
  block_display?: string | null
  site_display?: string | null
  slot_index: number
  detail_url: string
  image_url: string
  title: string
}

export interface TenantSitePrivacyPolicySectionRow {
  id: number
  created_at?: string
  updated_at?: string
  site: number
  site_display?: string | null
  language: string
  title: string
  body: string
  sort_order: number
  is_visible: boolean
}

export interface TenantPartnerCompanyRow {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number
  tenant_display?: string | null
  name: string
  short_name: string
  country: string
  website: string
  logo_url: string
  contact_name: string
  contact_email: string
  contact_phone: string
  address: string
  description: string
  is_active: boolean
}

export type TenantPayload = Omit<
  TenantRow,
  | 'id'
  | 'created_at'
  | 'updated_at'
  | 'primary_admin_display'
  | 'is_subscription_expired'
  | 'active_member_count'
>
export type TenantMembershipPayload = Omit<
  TenantMembershipRow,
  | 'id'
  | 'created_at'
  | 'updated_at'
  | 'user_display'
  | 'tenant_display'
  | 'department_display'
  | 'reports_to_display'
  | 'invited_by_display'
  | 'roles_display'
>
export type DepartmentPayload = Omit<DepartmentRow, 'id' | 'created_at' | 'updated_at'>
export type ProductPayload = Omit<
  ProductRow,
  'id' | 'created_at' | 'updated_at' | 'category_display' | 'partner_company_display' | 'brand'
>
export type ProductCategoryPayload = Omit<
  ProductCategoryRow,
  | 'id'
  | 'created_at'
  | 'updated_at'
  | 'brand_detail'
  | 'partner_company_display'
  | 'parent_display'
  | 'localized_name'
  | 'localized_description'
>
export type CustomerPayload = Omit<
  CustomerRow,
  'id' | 'created_at' | 'updated_at' | 'tenant_display'
>
export type InquiryPayload = Omit<
  InquiryRow,
  'id' | 'created_at' | 'updated_at' | 'tenant_display' | 'customer_display' | 'assignee_display'
>
export type QuotationPayload = Omit<
  QuotationRow,
  | 'id'
  | 'created_at'
  | 'updated_at'
  | 'tenant_display'
  | 'customer_display'
  | 'inquiry_display'
  | 'owner_display'
>
export type VATRatePayload = Omit<VATRateRow, 'id' | 'created_at' | 'updated_at'>
export type ProductTranslationPayload = Omit<
  ProductTranslationRow,
  'id' | 'created_at' | 'updated_at' | 'product_display'
>
export type ProductCategoryTranslationPayload = Omit<
  ProductCategoryTranslationRow,
  'id' | 'created_at' | 'updated_at' | 'category_display'
>
export type TenantSitePayload = Omit<
  TenantSiteRow,
  'id' | 'created_at' | 'updated_at' | 'tenant_display'
>
export type TenantSiteNavItemPayload = Omit<
  TenantSiteNavItemRow,
  | 'id'
  | 'created_at'
  | 'updated_at'
  | 'site_display'
  | 'parent_display'
  | 'partner_company_display'
  | 'i18n_titles'
> & {
  translations?: { language: string; title: string; subtitle?: string }[]
}
export type TenantSiteHeroSlidePayload = Omit<
  TenantSiteHeroSlideRow,
  'id' | 'created_at' | 'updated_at' | 'site_display'
>
export type TenantSiteHomeSpotlightPayload = Omit<
  TenantSiteHomeSpotlightRow,
  'id' | 'created_at' | 'updated_at' | 'site_display' | 'product_display'
>
export type TenantSiteFeaturedCardPayload = Omit<
  TenantSiteFeaturedCardRow,
  'id' | 'created_at' | 'updated_at' | 'site_display' | 'product_display'
>
export type TenantSitePartnerShowcaseBlockPayload = Omit<
  TenantSitePartnerShowcaseBlockRow,
  'id' | 'created_at' | 'updated_at' | 'site_display' | 'partner_company_display'
>
export type TenantSitePartnerShowcaseItemPayload = Omit<
  TenantSitePartnerShowcaseItemRow,
  'id' | 'created_at' | 'updated_at' | 'block_display' | 'site_display'
>
export type TenantSitePrivacyPolicySectionPayload = Omit<
  TenantSitePrivacyPolicySectionRow,
  'id' | 'created_at' | 'updated_at' | 'site_display'
>
export type TenantPartnerCompanyPayload = Omit<
  TenantPartnerCompanyRow,
  'id' | 'created_at' | 'updated_at' | 'tenant' | 'tenant_display'
> & { tenant?: number }

export const tenantApi = createEntityApi<TenantRow, TenantPayload>('/api/v1/tenants/')
export const departmentApi = createEntityApi<DepartmentRow, DepartmentPayload>('/api/v1/departments/')
export const tenantMembershipApi = createEntityApi<TenantMembershipRow, TenantMembershipPayload>(
  '/api/v1/tenant-memberships/',
)
export const productApi = createEntityApi<ProductRow, ProductPayload>('/api/v1/admin-products/')
export const tenantSiteProductApi = createEntityApi<ProductRow, ProductPayload>('/api/v1/tenant-site-products/')
export const tenantSiteProductCategoryApi = createEntityApi<ProductCategoryRow, ProductCategoryPayload>(
  '/api/v1/tenant-site-product-categories/',
)
export const customerApi = createEntityApi<CustomerRow, CustomerPayload>('/api/v1/customers/')
export const inquiryApi = createEntityApi<InquiryRow, InquiryPayload>('/api/v1/inquiries/')
export const quotationApi = createEntityApi<QuotationRow, QuotationPayload>('/api/v1/quotations/')
export const vatRateApi = createEntityApi<VATRateRow, VATRatePayload>('/api/v1/vat-rates/')
export const consentLogApi = createEntityApi<ConsentLogRow, never>('/api/v1/consent-logs/')
export const productTranslationApi = createEntityApi<ProductTranslationRow, ProductTranslationPayload>(
  '/api/v1/admin-product-translations/',
)
export const productCategoryTranslationApi = createEntityApi<
  ProductCategoryTranslationRow,
  ProductCategoryTranslationPayload
>('/api/v1/admin-product-category-translations/')
export const tenantSiteApi = createEntityApi<TenantSiteRow, TenantSitePayload>('/api/v1/tenant-sites/')
export const tenantPartnerCompanyApi = createEntityApi<TenantPartnerCompanyRow, TenantPartnerCompanyPayload>(
  '/api/v1/tenant-partner-companies/',
)
export const tenantSiteNavItemApi = createEntityApi<TenantSiteNavItemRow, TenantSiteNavItemPayload>(
  '/api/v1/tenant-site-nav-items/',
)
export const tenantSiteHeroSlideApi = createEntityApi<TenantSiteHeroSlideRow, TenantSiteHeroSlidePayload>(
  '/api/v1/tenant-site-hero-slides/',
)
export const tenantSiteHomeSpotlightApi = createEntityApi<
  TenantSiteHomeSpotlightRow,
  TenantSiteHomeSpotlightPayload
>('/api/v1/tenant-site-home-spotlights/')
export const tenantSiteFeaturedCardApi = createEntityApi<
  TenantSiteFeaturedCardRow,
  TenantSiteFeaturedCardPayload
>('/api/v1/tenant-site-featured-cards/')
export const tenantSitePartnerShowcaseBlockApi = createEntityApi<
  TenantSitePartnerShowcaseBlockRow,
  TenantSitePartnerShowcaseBlockPayload
>('/api/v1/tenant-site-partner-showcase-blocks/')
export const tenantSitePartnerShowcaseItemApi = createEntityApi<
  TenantSitePartnerShowcaseItemRow,
  TenantSitePartnerShowcaseItemPayload
>('/api/v1/tenant-site-partner-showcase-items/')
export const tenantSitePrivacyPolicySectionApi = createEntityApi<
  TenantSitePrivacyPolicySectionRow,
  TenantSitePrivacyPolicySectionPayload
>('/api/v1/tenant-site-privacy-policy-sections/')
