import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { searchableSelectProps, tenantSiteOptions } from '../../api/options'
import {
  tenantSiteHeroSlideApi,
  type TenantSiteHeroSlidePayload,
  type TenantSiteHeroSlideRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type TenantSiteHeroSlideFormValues = TenantSiteHeroSlidePayload & Record<string, unknown>

const TenantSiteHeroCarouselPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_config.view')
  const canCreate = hasPermission('site_config.create')
  const canUpdate = hasPermission('site_config.update')
  const canDelete = hasPermission('site_config.delete')

  const languageOptions = useMemo(
    () => [
      { label: t('site.nav.language.zhHans'), value: 'zh-hans' },
      { label: t('site.nav.language.en'), value: 'en' },
    ],
    [t],
  )

  const fields = useMemo<EntityFieldConfig<TenantSiteHeroSlideRow>[]>(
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
        key: 'language',
        title: t('site.nav.fields.menuLanguage'),
        valueType: 'select',
        options: languageOptions,
        search: true,
        form: {
          rules: [{ required: true, message: t('site.nav.validation.languageRequired') }],
        },
        table: { width: 140 },
      },
      {
        key: 'image_url',
        title: t('site.heroCarousel.fields.imageUrl'),
        valueType: 'text',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.heroCarousel.validation.imageRequired') }],
        },
        table: { width: 240, ellipsis: true },
      },
      { key: 'title', title: t('site.nav.fields.title'), valueType: 'text', search: true, table: { width: 160 } },
      {
        key: 'subtitle',
        title: t('site.heroCarousel.fields.subtitle'),
        valueType: 'text',
        search: false,
        table: { width: 200, ellipsis: true },
      },
      {
        key: 'link_url',
        title: t('site.heroCarousel.fields.linkUrl'),
        valueType: 'text',
        search: false,
        form: {
          placeholder: t('site.heroCarousel.placeholders.linkUrl'),
        },
        table: { width: 220, ellipsis: true },
      },
      {
        key: 'open_in_new_tab',
        title: t('site.nav.fields.openInNewTab'),
        valueType: 'select',
        options: [
          { label: t('common.yes'), value: true },
          { label: t('common.no'), value: false },
        ],
        search: false,
        table: { width: 120 },
      },
      { key: 'sort_order', title: t('fields.sortOrder'), valueType: 'digit', search: false, table: { width: 100 } },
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
    [languageOptions, t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<TenantSiteHeroSlideRow, TenantSiteHeroSlideFormValues>
      listTitle={t('site.heroCarousel.listTitle')}
      fields={fields}
      api={tenantSiteHeroSlideApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.heroCarousel.actions.create')}
      editTitle={t('site.heroCarousel.actions.edit')}
      createDefaults={{
        site: 0,
        language: 'zh-hans',
        image_url: '',
        title: '',
        subtitle: '',
        link_url: '',
        open_in_new_tab: false,
        sort_order: 0,
        is_visible: true,
      }}
      transformSubmit={(values) => ({
        site: Number(values.site),
        language: String(values.language ?? '').trim(),
        image_url: String(values.image_url ?? '').trim(),
        title: String(values.title ?? '').trim(),
        subtitle: String(values.subtitle ?? '').trim(),
        link_url: String(values.link_url ?? '').trim(),
        open_in_new_tab: Boolean(values.open_in_new_tab),
        sort_order: Number(values.sort_order ?? 0),
        is_visible: Boolean(values.is_visible),
      })}
      tableScrollX={1500}
    />
  )
}

export default TenantSiteHeroCarouselPage
