import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Flex, Result, Tag, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import { tenantOptions, searchableSelectProps } from '../../api/options'
import { tenantSiteApi, type TenantSitePayload, type TenantSiteRow } from '../../api/business'
import { useAuth } from '../../auth/useAuth'

const { Paragraph } = Typography

type TenantSiteFormValues = TenantSitePayload & Record<string, unknown>

const languageOptions = [
  { label: 'English', value: 'en' },
  { label: '中文', value: 'zh' },
]

const currencyOptions = ['USD', 'CNY', 'EUR', 'RUB', 'IDR', 'VND', 'THB', 'PHP', 'PLN', 'GBP'].map((item) => ({
  label: item,
  value: item,
}))

const TenantSiteConfigPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_config.view')
  const canCreate = hasPermission('site_config.create')
  const canUpdate = hasPermission('site_config.update')
  const canDelete = hasPermission('site_config.delete')

  const fields = useMemo<EntityFieldConfig<TenantSiteRow>[]>(
    () => [
      { key: 'id', title: t('fields.id'), valueType: 'digit', form: false, search: true, table: { width: 72 } },
      {
        key: 'tenant',
        title: t('site.fields.tenant'),
        valueType: 'select',
        search: { valueType: 'digit' },
        form: {
          rules: [{ required: true, message: t('site.validation.tenantRequired') }],
          request: tenantOptions,
          componentProps: searchableSelectProps,
        },
        table: { width: 200, render: (_, row) => row.tenant_display || row.tenant },
      },
      { key: 'site_name', title: t('site.fields.siteName'), valueType: 'text', search: true, table: { width: 180 } },
      { key: 'domain', title: t('site.fields.domain'), valueType: 'text', search: true, table: { width: 220 } },
      { key: 'logo_url', title: t('site.fields.logoUrl'), valueType: 'text', search: false, table: { width: 240, ellipsis: true } },
      { key: 'default_language', title: t('site.fields.defaultLanguage'), valueType: 'select', options: languageOptions, search: true, table: { width: 130 } },
      { key: 'default_currency', title: t('site.fields.defaultCurrency'), valueType: 'select', options: currencyOptions, search: true, table: { width: 130 } },
      { key: 'contact_address', title: t('site.fields.contactAddress'), valueType: 'text', search: false, table: { width: 260, ellipsis: true } },
      { key: 'contact_phone', title: t('site.fields.contactPhone'), valueType: 'text', search: true, table: { width: 160 } },
      { key: 'contact_email', title: t('site.fields.contactEmail'), valueType: 'text', search: true, table: { width: 220, ellipsis: true } },
      { key: 'about_title', title: t('site.fields.aboutTitle'), valueType: 'text', search: false, table: false },
      { key: 'about_intro', title: t('site.fields.aboutIntro'), valueType: 'text', search: false, table: false },
      { key: 'about_body', title: t('site.fields.aboutBody'), valueType: 'textarea', search: false, table: false },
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
          render: (_, row) => <Tag color={row.is_active ? 'green' : 'default'}>{row.is_active ? t('status.enabled') : t('status.disabled')}</Tag>,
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
    <>
      <Card size="small" style={{ marginBottom: 16 }}>
        <Paragraph strong style={{ marginBottom: 8 }}>
          {t('site.heroCarousel.configCardTitle')}
        </Paragraph>
        <Paragraph type="secondary" style={{ marginBottom: 8 }}>
          {t('site.heroCarousel.configCardDesc')}
        </Paragraph>
        <Paragraph strong style={{ marginBottom: 8 }}>
          {t('site.homeSpotlight.configCardTitle')}
        </Paragraph>
        <Paragraph type="secondary" style={{ marginBottom: 12 }}>
          {t('site.homeSpotlight.configCardDesc')}
        </Paragraph>
        <Paragraph strong style={{ marginBottom: 8 }}>
          {t('site.featuredCards.configCardTitle')}
        </Paragraph>
        <Paragraph type="secondary" style={{ marginBottom: 12 }}>
          {t('site.featuredCards.configCardDesc')}
        </Paragraph>
        <Paragraph strong style={{ marginBottom: 8 }}>
          {t('site.partnerShowcase.configCardTitle')}
        </Paragraph>
        <Paragraph type="secondary" style={{ marginBottom: 12 }}>
          {t('site.partnerShowcase.configCardDesc')}
        </Paragraph>
        <Flex wrap="wrap" gap="small">
          <Link to="/admin/site/hero-carousel">
            <Button type="primary">{t('site.heroCarousel.openManage')}</Button>
          </Link>
          <Link to="/admin/site/home-spotlight">
            <Button>{t('site.homeSpotlight.openManage')}</Button>
          </Link>
          <Link to="/admin/site/featured-cards">
            <Button>{t('site.featuredCards.openManage')}</Button>
          </Link>
          <Link to="/admin/site/partner-showcase-blocks">
            <Button>{t('site.partnerShowcase.openManageBlocks')}</Button>
          </Link>
          <Link to="/admin/site/partner-showcase-items">
            <Button>{t('site.partnerShowcase.openManageItems')}</Button>
          </Link>
          <Link to="/admin/site/privacy-policy">
            <Button>{t('site.privacyPolicy.openManage')}</Button>
          </Link>
        </Flex>
      </Card>
      <AdminTablePage<TenantSiteRow, TenantSiteFormValues>
        listTitle={t('site.configListTitle')}
        fields={fields}
        api={tenantSiteApi}
        rowKey="id"
        canCreate={canCreate}
        canUpdate={canUpdate}
        canDelete={canDelete}
        createTitle={t('site.actions.createConfig')}
        editTitle={t('site.actions.editConfig')}
        createDefaults={{
          tenant: 0,
          domain: '',
          site_name: '',
          logo_url: '',
          default_language: 'en',
          default_currency: 'USD',
          contact_address: '',
          contact_phone: '',
          contact_email: '',
          about_title: '',
          about_intro: '',
          about_body: '',
          is_active: true,
        }}
        transformSubmit={(values) => ({
          tenant: Number(values.tenant),
          domain: values.domain?.trim() ?? '',
          site_name: values.site_name?.trim() ?? '',
          logo_url: values.logo_url?.trim() ?? '',
          default_language: values.default_language,
          default_currency: values.default_currency,
          contact_address: values.contact_address?.trim() ?? '',
          contact_phone: values.contact_phone?.trim() ?? '',
          contact_email: values.contact_email?.trim() ?? '',
          about_title: values.about_title?.trim() ?? '',
          about_intro: values.about_intro?.trim() ?? '',
          about_body: values.about_body?.trim() ?? '',
          is_active: values.is_active,
        })}
        tableScrollX={1800}
      />
    </>
  )
}

export default TenantSiteConfigPage
