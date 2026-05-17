import { useMemo } from 'react'
import { Result } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { searchableSelectProps, tenantSitePartnerShowcaseBlockOptions } from '../../api/options'
import {
  tenantSitePartnerShowcaseItemApi,
  type TenantSitePartnerShowcaseItemPayload,
  type TenantSitePartnerShowcaseItemRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type FormValues = TenantSitePartnerShowcaseItemPayload & Record<string, unknown>

/**
 * 「合作商展示条目」管理页面（每个 Block 下挂的 0–3 张商品卡片）。
 *
 * 后端表：TenantSitePartnerShowcaseItem（block→外链商品卡片）。
 * 槽位 slot_index 0–3，由后端 unique 约束保证不重复。
 */
const TenantSitePartnerShowcaseItemsPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_config.view')
  const canCreate = hasPermission('site_config.create')
  const canUpdate = hasPermission('site_config.update')
  const canDelete = hasPermission('site_config.delete')

  const slotOptions = useMemo(
    () => [0, 1, 2, 3].map((i) => ({ label: `#${i}`, value: i })),
    [],
  )

  const fields = useMemo<EntityFieldConfig<TenantSitePartnerShowcaseItemRow>[]>(
    () => [
      { key: 'id', title: t('fields.id'), valueType: 'digit', form: false, search: true, table: { width: 72 } },
      {
        key: 'block',
        title: t('site.partnerShowcase.items.fields.block'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.items.validation.blockRequired') }],
          request: (keyword?: string) => tenantSitePartnerShowcaseBlockOptions(keyword),
          componentProps: searchableSelectProps,
        },
        table: { width: 220, render: (_, row) => row.block_display ?? `#${row.block}` },
      },
      {
        key: 'slot_index',
        title: t('site.partnerShowcase.items.fields.slotIndex'),
        valueType: 'select',
        options: slotOptions,
        search: false,
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.items.validation.slotRequired') }],
        },
        table: { width: 100, render: (_, row) => `#${row.slot_index}` },
      },
      {
        key: 'title',
        title: t('site.partnerShowcase.items.fields.title'),
        valueType: 'text',
        search: true,
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.items.validation.titleRequired') }],
        },
        table: { width: 200, ellipsis: true },
      },
      {
        key: 'image_url',
        title: t('site.partnerShowcase.items.fields.imageUrl'),
        valueType: 'text',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.items.validation.imageRequired') }],
        },
        table: { width: 220, ellipsis: true, copyable: true },
      },
      {
        key: 'detail_url',
        title: t('site.partnerShowcase.items.fields.detailUrl'),
        valueType: 'text',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.partnerShowcase.items.validation.detailRequired') }],
        },
        table: { width: 220, ellipsis: true, copyable: true },
      },
      { key: 'updated_at', title: t('fields.updatedAt'), valueType: 'dateTime', form: false, search: false, table: { width: 170 } },
    ],
    [slotOptions, t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<TenantSitePartnerShowcaseItemRow, FormValues>
      listTitle={t('site.partnerShowcase.items.listTitle')}
      fields={fields}
      api={tenantSitePartnerShowcaseItemApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.partnerShowcase.items.actions.create')}
      editTitle={t('site.partnerShowcase.items.actions.edit')}
      createDefaults={{
        block: 0,
        slot_index: 0,
        title: '',
        image_url: '',
        detail_url: '',
      }}
      transformSubmit={(values) => ({
        block: Number(values.block),
        slot_index: Number(values.slot_index ?? 0),
        title: String(values.title ?? '').trim(),
        image_url: String(values.image_url ?? '').trim(),
        detail_url: String(values.detail_url ?? '').trim(),
      })}
      tableScrollX={1300}
    />
  )
}

export default TenantSitePartnerShowcaseItemsPage
