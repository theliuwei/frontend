import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { searchableSelectProps, tenantPartnerCompanyOptions, tenantSiteOptions } from '../../api/options'
import {
  tenantSitePartnerShowcaseBlockApi,
  type TenantSitePartnerShowcaseBlockPayload,
  type TenantSitePartnerShowcaseBlockRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type FormValues = TenantSitePartnerShowcaseBlockPayload & Record<string, unknown>

/**
 * 「合作商展示区块」管理页面（产品列表页上方的供应商专区）。
 *
 * 后端表：TenantSitePartnerShowcaseBlock。
 * 一个区块代表一行供应商专区，下方挂 0–3 张商品卡片（在 ItemsPage 里维护）。
 */
const TenantSitePartnerShowcaseBlocksPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_config.view')
  const canCreate = hasPermission('site_config.create')
  const canUpdate = hasPermission('site_config.update')
  const canDelete = hasPermission('site_config.delete')

  const fields = useMemo<EntityFieldConfig<TenantSitePartnerShowcaseBlockRow>[]>(
    () => [
      { key: 'id', title: t('fields.id'), valueType: 'digit', form: false, search: true, table: { width: 72 } },
      {
        key: 'site',
        title: t('site.nav.fields.site'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          rules: [{ required: true, message: t('site.nav.validation.siteRequired') }],
          request: tenantSiteOptions,
          componentProps: searchableSelectProps,
        },
        table: { width: 200, render: (_, row) => row.site_display || row.site },
      },
      {
        key: 'partner_company',
        title: t('site.partnerShowcase.blocks.fields.partnerCompany'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          request: tenantPartnerCompanyOptions,
          componentProps: searchableSelectProps,
        },
        table: {
          width: 200,
          render: (_, row) => row.partner_company_display ?? '—',
        },
      },
      {
        key: 'column_heading',
        title: t('site.partnerShowcase.blocks.fields.columnHeading'),
        valueType: 'text',
        search: true,
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.blocks.validation.headingRequired') }],
        },
        table: { width: 200, ellipsis: true },
      },
      {
        key: 'supplier_page_url',
        title: t('site.partnerShowcase.blocks.fields.supplierPageUrl'),
        valueType: 'text',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.blocks.validation.supplierUrlRequired') }],
        },
        table: { width: 240, ellipsis: true, copyable: true },
      },
      {
        key: 'product_count_label',
        title: t('site.partnerShowcase.blocks.fields.productCountLabel'),
        valueType: 'text',
        search: false,
        table: { width: 140, ellipsis: true },
      },
      {
        key: 'sort_order',
        title: t('site.partnerShowcase.blocks.fields.sortOrder'),
        valueType: 'digit',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.blocks.validation.sortRequired') }],
          componentProps: { min: 0, max: 511 },
        },
        table: { width: 100, render: (_, row) => `#${row.sort_order}` },
      },
      {
        key: 'is_visible',
        title: t('site.nav.fields.isVisible'),
        valueType: 'select',
        options: [
          { label: t('status.visible'), value: true },
          { label: t('status.hidden'), value: false },
        ],
        search: true,
        table: {
          width: 100,
          render: (_, row) => (
            <Tag color={row.is_visible ? 'green' : 'default'}>
              {row.is_visible ? t('status.visible') : t('status.hidden')}
            </Tag>
          ),
        },
      },
      { key: 'updated_at', title: t('fields.updatedAt'), valueType: 'dateTime', form: false, search: false, table: { width: 170 } },
    ],
    [t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<TenantSitePartnerShowcaseBlockRow, FormValues>
      listTitle={t('site.partnerShowcase.blocks.listTitle')}
      fields={fields}
      api={tenantSitePartnerShowcaseBlockApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.partnerShowcase.blocks.actions.create')}
      editTitle={t('site.partnerShowcase.blocks.actions.edit')}
      createDefaults={{
        site: 0,
        partner_company: null,
        column_heading: '',
        supplier_page_url: '',
        product_count_label: '',
        sort_order: 0,
        is_visible: true,
      }}
      transformSubmit={(values) => {
        const rawPartner = (values as Record<string, unknown>).partner_company
        const partner_company =
          rawPartner === undefined || rawPartner === null || rawPartner === ''
            ? null
            : Number(rawPartner)
        return {
          site: Number(values.site),
          partner_company,
          column_heading: String(values.column_heading ?? '').trim(),
          supplier_page_url: String(values.supplier_page_url ?? '').trim(),
          product_count_label: String(values.product_count_label ?? '').trim(),
          sort_order: Number(values.sort_order ?? 0),
          is_visible: Boolean(values.is_visible),
        }
      }}
      tableScrollX={1500}
    />
  )
}

export default TenantSitePartnerShowcaseBlocksPage
