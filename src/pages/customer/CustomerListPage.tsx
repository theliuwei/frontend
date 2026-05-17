import { useEffect, useMemo, useState } from 'react'
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { App, Button, Card, Input, Result, Select, Space, Table, Tag } from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import debounce from 'lodash/debounce'
import { useTranslation } from 'react-i18next'
import { deleteCustomer, listCustomers, type Customer, type CustomerCurrency } from '../../api/customers'
import CustomerFormModal from './CustomerFormModal'

interface CustomerFilters {
  companyName: string
  country?: string
  currency?: CustomerCurrency
  isActive?: boolean
}

const currencyOptions: CustomerCurrency[] = ['USD', 'EUR', 'CNY']

const CustomerListPage = () => {
  const { t } = useTranslation('common')
  const { message, modal } = App.useApp()
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState<CustomerFilters>({ companyName: '' })
  const [searchValue, setSearchValue] = useState('')
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)

  const debouncedCompanySearch = useMemo(
    () =>
      debounce((value: string) => {
        setPagination((prev) => ({ ...prev, current: 1 }))
        setFilters((prev) => ({ ...prev, companyName: value.trim() }))
      }, 300),
    [],
  )

  useEffect(() => () => debouncedCompanySearch.cancel(), [debouncedCompanySearch])

  const customerQuery = useQuery({
    queryKey: ['customers', filters, pagination.current, pagination.pageSize],
    queryFn: () =>
      listCustomers({
        page: pagination.current,
        page_size: pagination.pageSize,
        company_name: filters.companyName || undefined,
        country: filters.country,
        currency: filters.currency,
        is_active: filters.isActive,
      }),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: async () => {
      message.success(t('messages.deleteSuccess'))
      await queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
    onError: (error) => {
      message.error(error instanceof Error ? error.message : t('messages.deleteFailed'))
    },
  })

  const countryOptions = useMemo(() => {
    const values = new Set<string>()
    customerQuery.data?.results.forEach((customer) => {
      if (customer.country) {
        values.add(customer.country)
      }
    })
    return Array.from(values)
      .sort((left, right) => left.localeCompare(right))
      .map((country) => ({ label: country, value: country }))
  }, [customerQuery.data?.results])

  const columns = useMemo<ColumnsType<Customer>>(
    () => [
      {
        title: t('customer.fields.companyName'),
        dataIndex: 'company_name',
        key: 'company_name',
        ellipsis: true,
      },
      {
        title: t('customer.fields.contactPerson'),
        dataIndex: 'contact_person',
        key: 'contact_person',
        width: 150,
      },
      {
        title: t('customer.fields.email'),
        dataIndex: 'email',
        key: 'email',
        width: 220,
        ellipsis: true,
      },
      {
        title: t('customer.fields.phone'),
        dataIndex: 'phone',
        key: 'phone',
        width: 150,
      },
      {
        title: t('customer.fields.country'),
        dataIndex: 'country',
        key: 'country',
        width: 140,
      },
      {
        title: t('customer.fields.currency'),
        dataIndex: 'currency',
        key: 'currency',
        width: 100,
      },
      {
        title: t('customer.fields.creditLimit'),
        key: 'credit_limit',
        width: 160,
        render: (_, record) => `${record.currency} ${Number(record.credit_limit || 0).toFixed(2)}`,
      },
      {
        title: t('status.label'),
        dataIndex: 'is_active',
        key: 'is_active',
        width: 110,
        render: (value: boolean) => (
          <Tag color={value ? 'green' : 'default'}>
            {value ? t('status.enabled') : t('status.disabled')}
          </Tag>
        ),
      },
      {
        title: t('adminTable.actions'),
        key: 'actions',
        fixed: 'right',
        width: 150,
        render: (_, record) => (
          <Space>
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setEditingCustomer(record)
                setModalOpen(true)
              }}
            >
              {t('adminTable.edit')}
            </Button>
            <Button
              danger
              type="link"
              size="small"
              icon={<DeleteOutlined />}
              loading={deleteMutation.isPending}
              onClick={() => {
                modal.confirm({
                  title: t('adminTable.confirmDeleteTitle'),
                  content: t('customer.messages.confirmDelete', { name: record.company_name }),
                  okText: t('adminTable.delete'),
                  okType: 'danger',
                  cancelText: t('actions.cancel'),
                  onOk: () => deleteMutation.mutateAsync(record.id),
                })
              }}
            >
              {t('adminTable.delete')}
            </Button>
          </Space>
        ),
      },
    ],
    [deleteMutation, modal, t],
  )

  const handleTableChange = (nextPagination: TablePaginationConfig) => {
    setPagination({
      current: nextPagination.current ?? 1,
      pageSize: nextPagination.pageSize ?? 20,
    })
  }

  if (customerQuery.isError) {
    return (
      <Result
        status="error"
        title={t('customer.messages.loadFailed')}
        subTitle={customerQuery.error instanceof Error ? customerQuery.error.message : undefined}
        extra={
          <Button type="primary" onClick={() => customerQuery.refetch()}>
            {t('actions.refresh')}
          </Button>
        }
      />
    )
  }

  return (
    <Card
      title={t('customer.listTitle')}
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingCustomer(null)
            setModalOpen(true)
          }}
        >
          {t('customer.actions.create')}
        </Button>
      }
    >
      <Space className="mb-4 flex flex-wrap" size="middle">
        <Input.Search
          allowClear
          className="w-64"
          value={searchValue}
          placeholder={t('customer.placeholders.companyName')}
          onChange={(event) => {
            const nextValue = event.target.value
            setSearchValue(nextValue)
            debouncedCompanySearch(nextValue)
          }}
          onSearch={(value) => {
            debouncedCompanySearch.cancel()
            setPagination((prev) => ({ ...prev, current: 1 }))
            setFilters((prev) => ({ ...prev, companyName: value.trim() }))
          }}
        />
        <Select
          allowClear
          className="w-40"
          value={filters.country}
          options={countryOptions}
          placeholder={t('customer.fields.country')}
          onChange={(value) => {
            setPagination((prev) => ({ ...prev, current: 1 }))
            setFilters((prev) => ({ ...prev, country: value }))
          }}
        />
        <Select
          allowClear
          className="w-32"
          value={filters.currency}
          options={currencyOptions.map((currency) => ({ label: currency, value: currency }))}
          placeholder={t('customer.fields.currency')}
          onChange={(value) => {
            setPagination((prev) => ({ ...prev, current: 1 }))
            setFilters((prev) => ({ ...prev, currency: value }))
          }}
        />
        <Select
          allowClear
          className="w-32"
          value={filters.isActive}
          options={[
            { label: t('status.enabled'), value: true },
            { label: t('status.disabled'), value: false },
          ]}
          placeholder={t('status.label')}
          onChange={(value) => {
            setPagination((prev) => ({ ...prev, current: 1 }))
            setFilters((prev) => ({ ...prev, isActive: value }))
          }}
        />
      </Space>
      <Table<Customer>
        rowKey="id"
        columns={columns}
        dataSource={customerQuery.data?.results ?? []}
        loading={customerQuery.isLoading || customerQuery.isFetching}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: customerQuery.data?.count ?? 0,
          showSizeChanger: true,
        }}
        scroll={{ x: 1200 }}
        onChange={handleTableChange}
      />
      <CustomerFormModal
        open={modalOpen}
        editingCustomer={editingCustomer}
        onClose={() => {
          setModalOpen(false)
          setEditingCustomer(null)
        }}
      />
    </Card>
  )
}

export default CustomerListPage
