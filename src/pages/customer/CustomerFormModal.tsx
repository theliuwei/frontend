import { useEffect } from 'react'
import { App, Form, Input, InputNumber, Modal, Select } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  createCustomer,
  updateCustomer,
  type Customer,
  type CustomerCurrency,
  type CustomerPayload,
} from '../../api/customers'

export interface CustomerFormModalProps {
  open: boolean
  editingCustomer: Customer | null
  onClose: () => void
}

interface CustomerFormValues {
  company_name: string
  contact_person?: string
  email?: string
  phone?: string
  country?: string
  address?: string
  tax_number?: string
  credit_limit?: number
  currency: CustomerCurrency
}

const currencyOptions: CustomerCurrency[] = ['USD', 'EUR', 'CNY']

const toFormValues = (customer: Customer | null): CustomerFormValues => ({
  company_name: customer?.company_name ?? '',
  contact_person: customer?.contact_person ?? '',
  email: customer?.email ?? '',
  phone: customer?.phone ?? '',
  country: customer?.country ?? '',
  address: customer?.address ?? '',
  tax_number: customer?.tax_number ?? '',
  credit_limit: Number(customer?.credit_limit ?? 0),
  currency: customer?.currency ?? 'USD',
})

const toPayload = (values: CustomerFormValues): CustomerPayload => ({
  company_name: values.company_name.trim(),
  contact_person: values.contact_person?.trim() ?? '',
  email: values.email?.trim() ?? '',
  phone: values.phone?.trim() ?? '',
  country: values.country?.trim() ?? '',
  address: values.address?.trim() ?? '',
  tax_number: values.tax_number?.trim() ?? '',
  credit_limit: String(values.credit_limit ?? 0),
  currency: values.currency,
})

const CustomerFormModal = ({ open, editingCustomer, onClose }: CustomerFormModalProps) => {
  const { t } = useTranslation('common')
  const { message } = App.useApp()
  const [form] = Form.useForm<CustomerFormValues>()
  const queryClient = useQueryClient()
  const isEdit = Boolean(editingCustomer)

  const mutation = useMutation({
    mutationFn: async (values: CustomerFormValues) => {
      const payload = toPayload(values)
      if (editingCustomer) {
        return updateCustomer(editingCustomer.id, payload)
      }
      return createCustomer(payload)
    },
    onSuccess: async () => {
      message.success(isEdit ? t('customer.messages.updateSuccess') : t('customer.messages.createSuccess'))
      await queryClient.invalidateQueries({ queryKey: ['customers'] })
      onClose()
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : t('customer.messages.saveFailed'))
    },
  })

  useEffect(() => {
    if (open) {
      form.setFieldsValue(toFormValues(editingCustomer))
      return
    }
    form.resetFields()
  }, [editingCustomer, form, open])

  const handleOk = async () => {
    const values = await form.validateFields()
    mutation.mutate(values)
  }

  return (
    <Modal
      title={isEdit ? t('customer.actions.edit') : t('customer.actions.create')}
      open={open}
      onCancel={onClose}
      onOk={handleOk}
      confirmLoading={mutation.isPending}
      destroyOnHidden
      okText={t('actions.confirm')}
      cancelText={t('actions.cancel')}
    >
      <Form<CustomerFormValues>
        form={form}
        layout="vertical"
        initialValues={toFormValues(editingCustomer)}
        disabled={mutation.isPending}
      >
        <Form.Item
          name="company_name"
          label={t('customer.fields.companyName')}
          rules={[{ required: true, message: t('customer.validation.companyNameRequired') }]}
        >
          <Input placeholder={t('form.placeholders.input')} />
        </Form.Item>
        <Form.Item name="contact_person" label={t('customer.fields.contactPerson')}>
          <Input placeholder={t('form.placeholders.input')} />
        </Form.Item>
        <Form.Item
          name="email"
          label={t('customer.fields.email')}
          rules={[{ type: 'email', message: t('customer.validation.emailInvalid') }]}
        >
          <Input placeholder={t('form.placeholders.input')} />
        </Form.Item>
        <Form.Item name="phone" label={t('customer.fields.phone')}>
          <Input placeholder={t('form.placeholders.input')} />
        </Form.Item>
        <Form.Item name="country" label={t('customer.fields.country')}>
          <Input placeholder={t('form.placeholders.input')} />
        </Form.Item>
        <Form.Item name="address" label={t('customer.fields.address')}>
          <Input.TextArea rows={3} placeholder={t('form.placeholders.input')} />
        </Form.Item>
        <Form.Item name="tax_number" label={t('customer.fields.taxNumber')}>
          <Input placeholder={t('form.placeholders.input')} />
        </Form.Item>
        <Form.Item name="credit_limit" label={t('customer.fields.creditLimit')}>
          <InputNumber className="w-full" min={0} precision={2} />
        </Form.Item>
        <Form.Item
          name="currency"
          label={t('customer.fields.currency')}
          rules={[{ required: true, message: t('customer.validation.currencyRequired') }]}
        >
          <Select
            options={currencyOptions.map((currency) => ({ label: currency, value: currency }))}
            placeholder={t('form.placeholders.select')}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default CustomerFormModal
