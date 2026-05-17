import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { searchableSelectProps, tenantPartnerCompanyOptions, tenantSiteNavItemOptions, tenantSiteOptions } from '../../api/options'
import {
  tenantSiteNavItemApi,
  type TenantSiteNavItemPayload,
  type TenantSiteNavItemRow,
  type TenantSiteNavItemTranslationRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type TenantSiteNavMenuFormValues = TenantSiteNavItemPayload & {
  title_zh?: string
  title_en?: string
}

const normalizeNavLang = (code: string): string => {
  const v = (code || '').trim().toLowerCase()
  if (!v) return ''
  if (v.startsWith('zh')) return 'zh-hans'
  return v.split('-')[0] === 'zh' ? 'zh-hans' : v.split('-')[0]
}

const pickNavTranslation = (rows: TenantSiteNavItemTranslationRow[] | undefined, lang: string): string => {
  if (!rows?.length) return ''
  const want = normalizeNavLang(lang)
  for (const r of rows) {
    if (normalizeNavLang(r.language) === want) return r.title
  }
  return ''
}

const mergeNavTranslations = (
  editing: TenantSiteNavItemRow | undefined,
  menuLang: string,
  primaryTitle: string,
  title_zh: string | undefined,
  title_en: string | undefined,
): { language: string; title: string; subtitle: string }[] => {
  const ml = normalizeNavLang(menuLang)
  const others =
    editing?.i18n_titles?.filter((x) => {
      const nl = normalizeNavLang(x.language)
      return nl !== 'zh-hans' && nl !== 'en'
    }).map((x) => ({
      language: x.language,
      title: x.title,
      subtitle: x.subtitle ?? '',
    })) ?? []
  const zh = title_zh?.trim()
  const en = title_en?.trim()
  const primary = primaryTitle.trim()
  const next = [...others]

  if (ml === 'en') {
    const enLine = primary || en || ''
    if (enLine) next.push({ language: 'en', title: enLine, subtitle: '' })
    if (zh) next.push({ language: 'zh-hans', title: zh, subtitle: '' })
  } else {
    const zhLine = primary || zh || ''
    if (zhLine) next.push({ language: 'zh-hans', title: zhLine, subtitle: '' })
    if (en) next.push({ language: 'en', title: en, subtitle: '' })
  }

  return next
}

/** 主表 title：与所选菜单语言一致；英文菜单可从「英文菜单名」回填 */
const resolvePrimaryNavTitle = (
  menuLang: string,
  title: string | undefined,
  title_zh: string | undefined,
  title_en: string | undefined,
): string => {
  const ml = normalizeNavLang(menuLang)
  const main = (title ?? '').trim()
  if (ml === 'en') return main || (title_en ?? '').trim()
  return main || (title_zh ?? '').trim()
}

const TenantSiteNavMenuPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_nav.view')
  const canCreate = hasPermission('site_nav.create')
  const canUpdate = hasPermission('site_nav.update')
  const canDelete = hasPermission('site_nav.delete')

  const locationOptions = useMemo(
    () => [
      { label: t('site.nav.location.header'), value: 'header' },
      { label: t('site.nav.location.footer'), value: 'footer' },
      { label: t('site.nav.location.mobile'), value: 'mobile' },
    ],
    [t],
  )

  const navLanguageOptions = useMemo(
    () => [
      { label: t('site.nav.language.zhHans'), value: 'zh-hans' },
      { label: t('site.nav.language.en'), value: 'en' },
    ],
    [t],
  )

  const targetTypeOptions = useMemo(
    () => [
      { label: t('site.nav.target.home'), value: 'home' },
      { label: t('site.nav.target.page'), value: 'page' },
      { label: t('site.nav.target.productCategory'), value: 'product_category' },
      { label: t('site.nav.target.product'), value: 'product' },
      { label: t('site.nav.target.externalUrl'), value: 'external_url' },
      { label: t('site.nav.target.customPath'), value: 'custom_path' },
    ],
    [t],
  )

  const fields = useMemo<EntityFieldConfig<TenantSiteNavItemRow>[]>(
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
        options: navLanguageOptions,
        search: true,
        form: {
          rules: [{ required: true, message: t('site.nav.validation.languageRequired') }],
        },
        table: { width: 120 },
      },
      {
        key: 'parent',
        title: t('site.nav.fields.parent'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          request: (keyword, ctx) => {
            const v = ctx?.getFormValues?.() ?? {}
            const siteId = Number(v.site)
            const language = String(v.language ?? '').trim()
            return tenantSiteNavItemOptions(keyword, {
              site: Number.isFinite(siteId) && siteId > 0 ? siteId : undefined,
              language: language || undefined,
            })
          },
          componentProps: searchableSelectProps,
        },
        table: { width: 180, render: (_, row) => row.parent_display || '-' },
      },
      {
        key: 'partner_company',
        title: t('site.nav.fields.partnerCompanyColumn'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          request: (kw) => tenantPartnerCompanyOptions(kw),
          componentProps: { ...searchableSelectProps, allowClear: true },
        },
        table: { width: 200, render: (_, row) => row.partner_company_display || '-' },
      },
      {
        key: 'title',
        title: t('site.nav.fields.title'),
        valueType: 'text',
        search: true,
        form: {
          placeholder: t('site.nav.placeholders.titleMatchesLanguage'),
        },
        table: { width: 160 },
      },
      {
        key: 'title_zh',
        title: t('site.nav.fields.titleZhOptional'),
        valueType: 'text',
        search: false,
        table: false,
        form: {
          placeholder: t('site.nav.placeholders.titleZhOptional'),
        },
      },
      {
        key: 'title_en',
        title: t('site.nav.fields.titleEnOptional'),
        valueType: 'text',
        search: false,
        table: false,
        form: {
          placeholder: t('site.nav.placeholders.titleEnOptional'),
        },
      },
      { key: 'location', title: t('site.nav.fields.location'), valueType: 'select', options: locationOptions, search: true, form: { rules: [{ required: true, message: t('site.nav.validation.locationRequired') }] }, table: { width: 120 } },
      { key: 'target_type', title: t('site.nav.fields.targetType'), valueType: 'select', options: targetTypeOptions, search: true, form: { rules: [{ required: true, message: t('site.nav.validation.targetTypeRequired') }] }, table: { width: 150 } },
      { key: 'target_value', title: t('site.nav.fields.targetValue'), valueType: 'text', search: true, table: { width: 220, ellipsis: true } },
      { key: 'icon', title: t('site.nav.fields.icon'), valueType: 'text', search: false, table: { width: 120 } },
      { key: 'sort_order', title: t('fields.sortOrder'), valueType: 'digit', search: false, table: { width: 100 } },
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
    [locationOptions, navLanguageOptions, t, targetTypeOptions],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<TenantSiteNavItemRow, TenantSiteNavMenuFormValues>
      listTitle={t('site.nav.listTitle')}
      fields={fields}
      api={tenantSiteNavItemApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.nav.actions.create')}
      editTitle={t('site.nav.actions.edit')}
      createDefaults={{
        site: 0,
        parent: null,
        partner_company: null,
        language: 'zh-hans',
        title: '',
        title_zh: '',
        title_en: '',
        location: 'header',
        target_type: 'custom_path',
        target_value: '',
        icon: '',
        open_in_new_tab: false,
        sort_order: 0,
        is_visible: true,
      }}
      recordToFormValues={(record) => ({
        ...record,
        title_zh: pickNavTranslation(record.i18n_titles, 'zh-hans'),
        title_en: pickNavTranslation(record.i18n_titles, 'en'),
      })}
      transformSubmit={(values, editing) => {
        const language = String(values.language ?? '').trim()
        const title = resolvePrimaryNavTitle(language, values.title, values.title_zh, values.title_en)
        if (!title) {
          throw new Error(t('site.nav.validation.titleOrAltRequired'))
        }
        return {
          site: Number(values.site),
          parent: values.parent ? Number(values.parent) : null,
          partner_company: values.partner_company ? Number(values.partner_company) : null,
          language,
          title,
          location: values.location,
          target_type: values.target_type,
          target_value: values.target_value?.trim() ?? '',
          icon: values.icon?.trim() ?? '',
          open_in_new_tab: values.open_in_new_tab,
          sort_order: Number(values.sort_order ?? 0),
          is_visible: values.is_visible,
          translations: mergeNavTranslations(editing ?? undefined, language, title, values.title_zh, values.title_en),
        }
      }}
      tableScrollX={1800}
    />
  )
}

export default TenantSiteNavMenuPage
