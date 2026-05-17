import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { tenantSiteProductApi, type ProductPayload, type ProductRow } from '../../api/business'
import { searchableSelectProps, tenantPartnerCompanyOptions, tenantSiteProductCategoryOptions } from '../../api/options'
import { useAuth } from '../../auth/useAuth'

type ProductFormValues = ProductPayload & Record<string, unknown>

const renderDisplay = (displayValue?: string | null, id?: number | null) => displayValue || id || '-'

const TenantSiteProductManagePage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_product.view')
  const canCreate = hasPermission('site_product.create')
  const canUpdate = hasPermission('site_product.update')
  const canDelete = hasPermission('site_product.delete')

  const statusOptions = useMemo(
    () => [
      { label: t('site.product.status.draft'), value: 'draft' },
      { label: t('site.product.status.active'), value: 'active' },
      { label: t('site.product.status.archived'), value: 'archived' },
    ],
    [t],
  )

  const fields = useMemo<EntityFieldConfig<ProductRow>[]>(
    () => [
      { key: 'id', title: t('fields.id'), valueType: 'digit', form: false, search: true, table: { width: 72 } },
      {
        key: 'partner_company',
        title: t('product.fields.partnerCompany'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          rules: [{ required: true, message: t('site.product.validation.partnerRequired') }],
          request: tenantPartnerCompanyOptions,
          componentProps: searchableSelectProps,
        },
        table: { width: 200, render: (_, row) => renderDisplay(row.partner_company_display, row.partner_company) },
      },
      { key: 'sku', title: t('product.fields.sku'), valueType: 'text', search: true, table: { width: 140 } },
      { key: 'name', title: t('product.fields.name'), valueType: 'text', search: true, form: { rules: [{ required: true, message: t('product.validation.nameRequired') }] }, table: { width: 260, ellipsis: true } },
      { key: 'slug', title: t('product.fields.slug'), valueType: 'text', search: true, form: { rules: [{ required: true, message: t('product.validation.slugRequired') }] }, table: { width: 180, ellipsis: true } },
      {
        key: 'category',
        title: t('product.fields.category'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          rules: [{ required: true, message: t('product.validation.categoryRequired') }],
          request: (kw, ctx) => {
            const v = ctx?.getFormValues().partner_company
            const id = v != null && v !== '' ? Number(v) : NaN
            if (!Number.isFinite(id) || id <= 0) return Promise.resolve([])
            return tenantSiteProductCategoryOptions(kw, { partner_company: id })
          },
          componentProps: searchableSelectProps,
        },
        table: { width: 180, render: (_, row) => renderDisplay(row.category_display, row.category) },
      },
      { key: 'origin_country', title: t('product.fields.originCountry'), valueType: 'text', search: true, table: { width: 120 } },
      {
        key: 'status',
        title: t('site.product.fields.listingStatus'),
        valueType: 'select',
        options: statusOptions,
        search: true,
        form: { rules: [{ required: true, message: t('product.validation.statusRequired') }] },
        table: {
          width: 110,
          render: (_, row) => (
            <Tag color={row.status === 'active' ? 'green' : row.status === 'draft' ? 'default' : 'orange'}>
              {statusOptions.find((item) => item.value === row.status)?.label}
            </Tag>
          ),
        },
      },
      { key: 'sort_order', title: t('fields.sortOrder'), valueType: 'digit', search: false, table: { width: 90 } },
      { key: 'summary', title: t('product.fields.summary'), valueType: 'textarea', search: true, table: { width: 260, ellipsis: true } },
      { key: 'cover_image_url', title: t('product.fields.coverImageUrl'), valueType: 'text', search: false, form: { rules: [{ required: true, message: t('site.product.validation.coverRequired') }] }, table: { width: 240, ellipsis: true } },
      { key: 'video_url', title: t('product.fields.videoUrl'), valueType: 'text', search: false, form: { rules: [{ required: true, message: t('site.product.validation.videoRequired') }] }, table: { width: 240, ellipsis: true } },
      { key: 'external_id', title: t('product.fields.externalId'), valueType: 'text', form: false, search: true, table: false },
    ],
    [statusOptions, t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<ProductRow, ProductFormValues>
      fields={fields}
      api={tenantSiteProductApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.product.actions.create')}
      editTitle={t('site.product.actions.edit')}
      createDefaults={{
        sku: '',
        summary: '',
        description: '',
        cover_image_url: '',
        video_url: '',
        attributes: {},
        origin_country: '',
        source_url: '',
        external_id: '',
        status: 'draft',
        sort_order: 0,
        partner_company: null,
      }}
      transformSubmit={(values) => ({
        sku: values.sku?.trim() || null,
        name: values.name.trim(),
        slug: values.slug.trim(),
        summary: values.summary?.trim() ?? '',
        description: values.description?.trim() ?? '',
        cover_image_url: values.cover_image_url?.trim() ?? '',
        video_url: values.video_url?.trim() ?? '',
        attributes: values.attributes ?? {},
        origin_country: values.origin_country?.trim() ?? '',
        source_url: values.source_url?.trim() ?? '',
        external_id: values.external_id?.trim() ?? '',
        status: values.status,
        sort_order: Number(values.sort_order ?? 0),
        category: Number(values.category),
        partner_company: values.partner_company ? Number(values.partner_company) : null,
      })}
      tableScrollX={2300}
    />
  )
}

export default TenantSiteProductManagePage
