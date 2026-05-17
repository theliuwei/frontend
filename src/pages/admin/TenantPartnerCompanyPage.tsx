import { useMemo } from 'react'
import { Result, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { AdminTablePage, type EntityFieldConfig } from '../../components/admin-table'
import {
  tenantPartnerCompanyApi,
  type TenantPartnerCompanyPayload,
  type TenantPartnerCompanyRow,
} from '../../api/business'
import { useAuth } from '../../auth/useAuth'

type TenantPartnerCompanyFormValues = TenantPartnerCompanyPayload & Record<string, unknown>

const TenantPartnerCompanyPage = () => {
  const { t } = useTranslation('common')
  const { hasPermission } = useAuth()
  const canView = hasPermission('site_partner.view')
  const canCreate = hasPermission('site_partner.create')
  const canUpdate = hasPermission('site_partner.update')
  const canDelete = hasPermission('site_partner.delete')

  const fields = useMemo<EntityFieldConfig<TenantPartnerCompanyRow>[]>(
    () => [
      { key: 'id', title: t('fields.id'), valueType: 'digit', form: false, search: true, table: { width: 72 } },
      { key: 'name', title: t('site.partner.fields.name'), valueType: 'text', search: true, form: { rules: [{ required: true, message: t('site.partner.validation.nameRequired') }] }, table: { width: 220 } },
      { key: 'short_name', title: t('site.partner.fields.shortName'), valueType: 'text', search: true, table: { width: 140 } },
      { key: 'country', title: t('site.partner.fields.country'), valueType: 'text', search: true, table: { width: 140 } },
      { key: 'website', title: t('site.partner.fields.website'), valueType: 'text', search: false, table: { width: 220, ellipsis: true } },
      { key: 'logo_url', title: t('site.partner.fields.logoUrl'), valueType: 'text', search: false, table: { width: 220, ellipsis: true } },
      { key: 'contact_name', title: t('site.partner.fields.contactName'), valueType: 'text', search: true, table: { width: 140 } },
      { key: 'contact_email', title: t('site.partner.fields.contactEmail'), valueType: 'text', search: true, table: { width: 190 } },
      { key: 'contact_phone', title: t('site.partner.fields.contactPhone'), valueType: 'text', search: false, table: { width: 150 } },
      { key: 'address', title: t('site.partner.fields.address'), valueType: 'textarea', search: false, table: { width: 240, ellipsis: true } },
      { key: 'description', title: t('site.partner.fields.description'), valueType: 'textarea', search: true, table: { width: 260, ellipsis: true } },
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
    ],
    [t],
  )

  if (!canView) {
    return <Result status="403" title={t('permission.deniedTitle')} subTitle={t('permission.deniedDesc')} />
  }

  return (
    <AdminTablePage<TenantPartnerCompanyRow, TenantPartnerCompanyFormValues>
      fields={fields}
      api={tenantPartnerCompanyApi}
      rowKey="id"
      canCreate={canCreate}
      canUpdate={canUpdate}
      canDelete={canDelete}
      createTitle={t('site.partner.actions.create')}
      editTitle={t('site.partner.actions.edit')}
      createDefaults={{
        name: '',
        short_name: '',
        country: '',
        website: '',
        logo_url: '',
        contact_name: '',
        contact_email: '',
        contact_phone: '',
        address: '',
        description: '',
        is_active: true,
      }}
      transformSubmit={(values) => ({
        name: values.name?.trim() ?? '',
        short_name: values.short_name?.trim() ?? '',
        country: values.country?.trim() ?? '',
        website: values.website?.trim() ?? '',
        logo_url: values.logo_url?.trim() ?? '',
        contact_name: values.contact_name?.trim() ?? '',
        contact_email: values.contact_email?.trim() ?? '',
        contact_phone: values.contact_phone?.trim() ?? '',
        address: values.address?.trim() ?? '',
        description: values.description?.trim() ?? '',
        is_active: values.is_active,
      })}
      tableScrollX={2200}
    />
  )
}

export default TenantPartnerCompanyPage
