import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import {
  tenantSiteProductCategoryApi,
  type ProductCategoryPayload,
  type ProductCategoryRow,
} from '../../api/business'
import { activeBrandOptions, searchableSelectProps, tenantPartnerCompanyOptions, tenantSiteProductCategoryOptions } from '../../api/options'
import { useAuth } from '../../auth/useAuth'

type ProductCategoryFormValues = ProductCategoryPayload & Record<string, unknown>

const renderDisplay = (displayValue?: string | null, id?: number | null) => displayValue || id || '-'

const TenantSiteCategoryManagePage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_category.view')
  const canCreate = hasPermission('site_category.create')
  const canUpdate = hasPermission('site_category.update')
  const canDelete = hasPermission('site_category.delete')

  const fields = useMemo<EntityFieldConfig<ProductCategoryRow>[]>(
    () => [
      { key: 'id', title: t('fields.id'), valueType: 'digit', form: false, search: true, table: { width: 72 } },
      {
        key: 'partner_company',
        title: t('product.fields.partnerCompany'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          rules: [{ required: true, message: t('site.category.validation.partnerRequired') }],
          request: tenantPartnerCompanyOptions,
          componentProps: searchableSelectProps,
        },
        table: {
          width: 200,
          render: (_, row) => renderDisplay(row.partner_company_display, row.partner_company),
        },
      },
      {
        key: 'brand',
        title: t('site.category.fields.brand'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          rules: [{ required: true, message: t('site.category.validation.brandRequired') }],
          request: activeBrandOptions,
          componentProps: searchableSelectProps,
        },
        table: {
          width: 180,
          render: (_, row) => row.brand_detail?.name ?? renderDisplay(undefined, row.brand),
        },
      },
      {
        key: 'parent',
        title: t('site.category.fields.parent'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          request: (kw, ctx) => {
            const pid = ctx?.getFormValues().partner_company
            const n = pid != null && pid !== '' ? Number(pid) : NaN
            if (!Number.isFinite(n) || n <= 0) return Promise.resolve([])
            return tenantSiteProductCategoryOptions(kw, { partner_company: n })
          },
          componentProps: { ...searchableSelectProps, allowClear: true },
        },
        table: { width: 180, render: (_, row) => renderDisplay(row.parent_display, row.parent) },
      },
      {
        key: 'name',
        title: t('product.fields.name'),
        valueType: 'text',
        search: true,
        form: { rules: [{ required: true, message: t('site.category.validation.nameRequired') }] },
        table: { width: 200, ellipsis: true },
      },
      {
        key: 'slug',
        title: t('product.fields.slug'),
        valueType: 'text',
        search: true,
        form: { rules: [{ required: true, message: t('site.category.validation.slugRequired') }] },
        table: { width: 200, ellipsis: true },
      },
      {
        key: 'description',
        title: t('site.category.fields.description'),
        valueType: 'textarea',
        search: true,
        table: { width: 260, ellipsis: true },
      },
      {
        key: 'external_slug',
        title: t('site.category.fields.externalSlug'),
        valueType: 'text',
        search: true,
        table: { width: 200, ellipsis: true },
      },
      { key: 'sort_order', title: t('fields.sortOrder'), valueType: 'digit', search: false, table: { width: 90 } },
      {
        key: 'is_active',
        title: t('status.label'),
        valueType: 'select',
        options: [
          { label: t('status.enabled'), value: true },
          { label: t('status.disabled'), value: false },
        ],
        search: true,
        table: {
          width: 100,
          render: (_, row) => (
            <Tag color={row.is_active ? 'green' : 'default'}>{row.is_active ? t('status.enabled') : t('status.disabled')}</Tag>
          ),
        },
      },
    ],
    [t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<ProductCategoryRow, ProductCategoryFormValues>
      listTitle={t('site.category.listTitle')}
      fields={fields}
      api={tenantSiteProductCategoryApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.category.actions.create')}
      editTitle={t('site.category.actions.edit')}
      createDefaults={{
        partner_company: 0,
        brand: 0,
        parent: null,
        name: '',
        slug: '',
        description: '',
        external_slug: '',
        sort_order: 0,
        is_active: true,
      }}
      transformSubmit={(values) => ({
        partner_company: Number(values.partner_company),
        brand: Number(values.brand),
        parent: values.parent ? Number(values.parent) : null,
        name: values.name.trim(),
        slug: values.slug.trim(),
        description: values.description?.trim() ?? '',
        external_slug: values.external_slug?.trim() ?? '',
        sort_order: Number(values.sort_order ?? 0),
        is_active: Boolean(values.is_active),
      })}
      tableScrollX={1600}
    />
  )
}

export default TenantSiteCategoryManagePage
