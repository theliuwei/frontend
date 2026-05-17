import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { searchableSelectProps, tenantSiteOptions } from '../../api/options'
import {
  tenantSitePrivacyPolicySectionApi,
  type TenantSitePrivacyPolicySectionPayload,
  type TenantSitePrivacyPolicySectionRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type FormValues = TenantSitePrivacyPolicySectionPayload & Record<string, unknown>

/**
 * 「独立站隐私政策」管理页面（按 site × language × sort_order 维护章节）。
 *
 * 后端表：TenantSitePrivacyPolicySection。
 * 一个 site 在每种语言下可以挂多段（提示条款 / 免责声明 / Privacy Policy / Cookie / 个人信息保护 / 未成年人保护…），
 * 由 sort_order 控制独立站上展示的先后顺序。
 *
 * 与其它管理页同构，纯数据驱动；新增 / 修改 / 删除均无需改前端。
 */
const TenantSitePrivacyPolicyManagePage = () => {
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

  const fields = useMemo<EntityFieldConfig<TenantSitePrivacyPolicySectionRow>[]>(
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
        table: { width: 120 },
      },
      {
        key: 'title',
        title: t('site.privacyPolicy.fields.title'),
        valueType: 'text',
        search: true,
        form: {
          rules: [{ required: true, message: t('site.privacyPolicy.validation.titleRequired') }],
          componentProps: { maxLength: 200 },
        },
        table: { width: 240, ellipsis: true },
      },
      {
        key: 'body',
        title: t('site.privacyPolicy.fields.body'),
        valueType: 'textarea',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.privacyPolicy.validation.bodyRequired') }],
          componentProps: { autoSize: { minRows: 4, maxRows: 16 } },
        },
        table: { width: 360, ellipsis: true },
      },
      {
        key: 'sort_order',
        title: t('site.privacyPolicy.fields.sortOrder'),
        valueType: 'digit',
        search: false,
        form: {
          rules: [{ required: true, message: t('site.privacyPolicy.validation.sortRequired') }],
          componentProps: { min: 0, max: 999 },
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
    [languageOptions, t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<TenantSitePrivacyPolicySectionRow, FormValues>
      listTitle={t('site.privacyPolicy.listTitle')}
      fields={fields}
      api={tenantSitePrivacyPolicySectionApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.privacyPolicy.actions.create')}
      editTitle={t('site.privacyPolicy.actions.edit')}
      createDefaults={{
        site: 0,
        language: 'zh-hans',
        title: '',
        body: '',
        sort_order: 0,
        is_visible: true,
      }}
      transformSubmit={(values) => ({
        site: Number(values.site),
        language: String(values.language ?? '').trim(),
        title: String(values.title ?? '').trim(),
        body: String(values.body ?? '').trim(),
        sort_order: Number(values.sort_order ?? 0),
        is_visible: Boolean(values.is_visible),
      })}
      tableScrollX={1500}
    />
  )
}

export default TenantSitePrivacyPolicyManagePage
