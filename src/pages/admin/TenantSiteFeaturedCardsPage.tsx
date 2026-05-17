import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { searchableSelectProps, tenantSiteOptions, tenantSiteProductOptions } from '../../api/options'
import {
  tenantSiteFeaturedCardApi,
  type TenantSiteFeaturedCardPayload,
  type TenantSiteFeaturedCardRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type FormValues = TenantSiteFeaturedCardPayload & Record<string, unknown>

/**
 * 「首页精选产品卡片」管理页面。
 *
 * 后端表：TenantSiteFeaturedCard。
 * 维度：site → 一组卡片（external 详情链接 + 封面 + 标题 + 摘要），
 * 用 sort_order 排序（0–63）。
 *
 * 与 TenantSiteHomeSpotlightPage 同构，仅业务字段不同；
 * 页面本身只做配置，所有渲染逻辑都走 AdminTablePage 数据驱动。
 */
const TenantSiteFeaturedCardsPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_config.view')
  const canCreate = hasPermission('site_config.create')
  const canUpdate = hasPermission('site_config.update')
  const canDelete = hasPermission('site_config.delete')

  const fields = useMemo<EntityFieldConfig<TenantSiteFeaturedCardRow>[]>(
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
        title: t('site.featuredCards.fields.product'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          request: tenantSiteProductOptions,
          componentProps: searchableSelectProps,
        },
        table: {
          width: 240,
          render: (_, row) => row.product_display ?? (row.card_title ? `— (${row.card_title})` : '—'),
        },
      },
      {
        key: 'product_detail_url',
        title: t('site.featuredCards.fields.productDetailUrl'),
        valueType: 'text',
        search: false,
        table: { width: 220, ellipsis: true, copyable: true },
      },
      {
        key: 'card_image_url',
        title: t('site.featuredCards.fields.cardImageUrl'),
        valueType: 'text',
        search: false,
        table: { width: 220, ellipsis: true, copyable: true },
      },
      {
        key: 'card_title',
        title: t('site.featuredCards.fields.cardTitle'),
        valueType: 'text',
        search: true,
        table: { width: 200, ellipsis: true },
      },
      {
        key: 'card_summary',
        title: t('site.featuredCards.fields.cardSummary'),
        valueType: 'textarea',
        search: false,
        table: { width: 220, ellipsis: true },
      },
      {
        key: 'card_badge',
        title: t('site.featuredCards.fields.cardBadge'),
        valueType: 'select',
        search: true,
        options: [
          { label: t('site.featuredCards.badgeOptions.none'), value: '' },
          { label: t('site.featuredCards.badgeOptions.hot'), value: 'hot' },
          { label: t('site.featuredCards.badgeOptions.new'), value: 'new' },
        ],
        form: {
          componentProps: { allowClear: true },
        },
        table: { width: 90, render: (_, row) => row.card_badge || '—' },
      },
      {
        key: 'sort_order',
        title: t('site.featuredCards.fields.sortOrder'),
        valueType: 'digit',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.featuredCards.validation.sortRequired') }],
          componentProps: { min: 0, max: 63 },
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
    <AdminTablePage<TenantSiteFeaturedCardRow, FormValues>
      listTitle={t('site.featuredCards.listTitle')}
      fields={fields}
      api={tenantSiteFeaturedCardApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.featuredCards.actions.create')}
      editTitle={t('site.featuredCards.actions.edit')}
      createDefaults={{
        site: 0,
        product: null,
        product_detail_url: '',
        card_image_url: '',
        card_title: '',
        card_summary: '',
        sort_order: 0,
        is_visible: true,
      }}
      transformSubmit={(values) => {
        const rawProduct = (values as Record<string, unknown>).product
        const product =
          rawProduct === undefined || rawProduct === null || rawProduct === ''
            ? null
            : Number(rawProduct)
        return {
          site: Number(values.site),
          product,
          product_detail_url: String(values.product_detail_url ?? '').trim(),
          card_image_url: String(values.card_image_url ?? '').trim(),
          card_title: String(values.card_title ?? '').trim(),
          card_summary: String(values.card_summary ?? '').trim(),
          sort_order: Number(values.sort_order ?? 0),
          is_visible: Boolean(values.is_visible),
        }
      }}
      tableScrollX={1600}
    />
  )
}

export default TenantSiteFeaturedCardsPage
