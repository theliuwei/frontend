import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, App, Button, Card, Collapse, Form, Input, Result, Space, Spin, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { tenantSiteApi, type TenantSitePayload, type TenantSiteRow } from '../../api/business'
import { useAuth } from '../../auth/useAuth'

const { Paragraph, Title } = Typography

const TenantSiteFooterModulesPage = () => {
  const { t } = useTranslation('common')
  const { message } = App.useApp()
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_config.view')
  const canUpdate = hasPermission('site_config.update')
  const [form] = Form.useForm<{ footer_privacy_policy_url: string; footer_tagline: string; footer_copyright: string }>()
  const [loading, setLoading] = useState(true)
  const [site, setSite] = useState<TenantSiteRow | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await tenantSiteApi.list({ current: 1, pageSize: 20 })
      const row = data[0] ?? null
      setSite(row)
      if (row) {
        form.setFieldsValue({
          footer_privacy_policy_url: row.footer_privacy_policy_url ?? '',
          footer_tagline: row.footer_tagline ?? '',
          footer_copyright: row.footer_copyright ?? '',
        })
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : t('messages.submitFailed'))
      setSite(null)
    } finally {
      setLoading(false)
    }
  }, [form, message, t])

  useEffect(() => {
    void load()
  }, [load])

  const onSave = async () => {
    if (!site || !canUpdate) return
    try {
      const values = await form.validateFields()
      setSaving(true)
      const payload: TenantSitePayload = {
        tenant: site.tenant,
        domain: site.domain,
        site_name: site.site_name,
        logo_url: site.logo_url,
        default_language: site.default_language,
        default_currency: site.default_currency,
        is_active: site.is_active,
        footer_privacy_policy_url: values.footer_privacy_policy_url?.trim() ?? '',
        footer_tagline: values.footer_tagline?.trim() ?? '',
        footer_copyright: values.footer_copyright?.trim() ?? '',
      }
      if (!tenantSiteApi.update) return
      await tenantSiteApi.update(site.id, payload)
      message.success(t('messages.saveSuccess'))
      await load()
    } catch (error) {
      if (error && typeof error === 'object' && 'errorFields' in error) return
      message.error(error instanceof Error ? error.message : t('messages.submitFailed'))
    } finally {
      setSaving(false)
    }
  }

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  const collapseItems = [
    {
      key: 'about',
      label: t('site.footerModules.about.title'),
      children: <Paragraph style={{ marginBottom: 0 }}>{t('site.footerModules.about.body')}</Paragraph>,
    },
    {
      key: 'partner',
      label: t('site.footerModules.partner.title'),
      children: <Paragraph style={{ marginBottom: 0 }}>{t('site.footerModules.partner.body')}</Paragraph>,
    },
    {
      key: 'contact',
      label: t('site.footerModules.contact.title'),
      children: <Paragraph style={{ marginBottom: 0 }}>{t('site.footerModules.contact.body')}</Paragraph>,
    },
    {
      key: 'bottom',
      label: t('site.footerModules.bottomStrip.title'),
      children: <Paragraph style={{ marginBottom: 0 }}>{t('site.footerModules.bottomStrip.body')}</Paragraph>,
    },
  ]

  return (
    <Spin spinning={loading}>
      <Space direction="vertical" size="large" style={{ width: '100%', padding: 24 }}>
        <Title level={4} style={{ margin: 0 }}>
          {t('site.footerModules.pageTitle')}
        </Title>
        <Alert type="info" showIcon message={t('site.footerModules.intro')} />

        {!loading && !site ? (
          <Alert
            type="warning"
            showIcon
            message={t('site.footerModules.emptySite')}
            action={
              <Link to="/admin/site/config">
                <Button size="small" type="primary">
                  {t('menuNav.siteConfig')}
                </Button>
              </Link>
            }
          />
        ) : null}

        <Card title={t('site.footerModules.saveBar')} bordered={false}>
          <Form form={form} layout="vertical" disabled={!site || !canUpdate}>
            <Form.Item name="footer_privacy_policy_url" label={t('site.footerModules.fields.privacyUrl')}>
              <Input placeholder="https://..." />
            </Form.Item>
            <Form.Item name="footer_tagline" label={t('site.footerModules.fields.tagline')}>
              <Input.TextArea rows={2} />
            </Form.Item>
            <Form.Item name="footer_copyright" label={t('site.footerModules.fields.copyright')}>
              <Input.TextArea rows={2} />
            </Form.Item>
            <Button type="primary" onClick={() => void onSave()} loading={saving} disabled={!site || !canUpdate}>
              {t('site.footerModules.save')}
            </Button>
          </Form>
        </Card>

        <Card title={t('site.footerModules.modulesTitle')} bordered={false}>
          <Collapse items={collapseItems} />
        </Card>

        <Card bordered={false}>
          <Space wrap>
            <Link to="/admin/site/nav-menus">
              <Button>{t('site.footerModules.openNavMenus')}</Button>
            </Link>
            <Link to="/admin/site/partners">
              <Button>{t('site.footerModules.openPartners')}</Button>
            </Link>
            <Link to="/admin/site/products">
              <Button>{t('site.footerModules.openProducts')}</Button>
            </Link>
          </Space>
        </Card>
      </Space>
    </Spin>
  )
}

export default TenantSiteFooterModulesPage
