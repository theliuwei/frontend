import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { searchableSelectProps, tenantSiteOptions, tenantSiteProductOptions } from '../../api/options'
import {
  tenantSiteHomeSpotlightApi,
  type TenantSiteHomeSpotlightPayload,
  type TenantSiteHomeSpotlightRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type FormValues = TenantSiteHomeSpotlightPayload & Record<string, unknown>

const TenantSiteHomeSpotlightPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_config.view')
  const canCreate = hasPermission('site_config.create')
  const canUpdate = hasPermission('site_config.update')
  const canDelete = hasPermission('site_config.delete')

  const slotOptions = useMemo(
    () =>
      [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({
        label: t('site.homeSpotlight.slotOption', { index: i + 1 }),
        value: i,
      })),
    [t],
  )

  const fields = useMemo<EntityFieldConfig<TenantSiteHomeSpotlightRow>[]>(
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
        key: 'product',
        title: t('site.homeSpotlight.fields.product'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          request: tenantSiteProductOptions,
          componentProps: searchableSelectProps,
        },
        table: {
          width: 260,
          render: (_, row) =>
            row.product_display ?? (row.spotlight_display_name ? `— (${row.spotlight_display_name})` : '—'),
        },
      },
      {
        key: 'supplier_page_url',
        title: t('site.homeSpotlight.fields.supplierPageUrl'),
        valueType: 'text',
        search: false,
        table: { ellipsis: true, copyable: true, width: 200 },
      },
      {
        key: 'spotlight_image_url',
        title: t('site.homeSpotlight.fields.spotlightImageUrl'),
        valueType: 'text',
        search: false,
        table: { ellipsis: true, copyable: true, width: 200 },
      },
      {
        key: 'spotlight_display_name',
        title: t('site.homeSpotlight.fields.spotlightDisplayName'),
        valueType: 'text',
        search: false,
        table: { width: 200, ellipsis: true },
      },
      {
        key: 'sort_order',
        title: t('site.homeSpotlight.fields.slotIndex'),
        valueType: 'select',
        options: slotOptions,
        search: false,
        form: {
          rules: [{ required: true, message: t('site.homeSpotlight.validation.slotRequired') }],
        },
        table: { width: 100, render: (_, row) => `#${row.sort_order + 1}` },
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
          render: (_, row) => <Tag color={row.is_visible ? 'green' : 'default'}>{row.is_visible ? t('status.visible') : t('status.hidden')}</Tag>,
        },
      },
      { key: 'updated_at', title: t('fields.updatedAt'), valueType: 'dateTime', form: false, search: false, table: { width: 170 } },
    ],
    [slotOptions, t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<TenantSiteHomeSpotlightRow, FormValues>
      listTitle={t('site.homeSpotlight.listTitle')}
      fields={fields}
      api={tenantSiteHomeSpotlightApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.homeSpotlight.actions.create')}
      editTitle={t('site.homeSpotlight.actions.edit')}
      createDefaults={{
        site: 0,
        product: undefined,
        supplier_page_url: '',
        spotlight_image_url: '',
        spotlight_display_name: '',
        sort_order: 0,
        is_visible: true,
      }}
      transformSubmit={(values) => {
        const rawPid = (values as Record<string, unknown>).product
        const product =
          rawPid === undefined || rawPid === null || rawPid === ''
            ? null
            : Number(rawPid)
        return {
          site: Number(values.site),
          product,
          supplier_page_url: String(values.supplier_page_url ?? '').trim(),
          spotlight_image_url: String(values.spotlight_image_url ?? '').trim(),
          spotlight_display_name: String(values.spotlight_display_name ?? '').trim(),
          sort_order: Number(values.sort_order ?? 0),
          is_visible: Boolean(values.is_visible),
        }
      }}
      tableScrollX={1400}
    />
  )
}

export default TenantSiteHomeSpotlightPage
