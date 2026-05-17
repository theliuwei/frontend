import { del, get, patch, post } from './http'

export type CustomerCurrency = 'USD' | 'EUR' | 'CNY'

export interface Customer {
  id: number
  created_at?: string
  updated_at?: string
  tenant: number
  tenant_display?: string | null
  company_name: string
  contact_person: string
  email: string
  phone: string
  country: string
  address: string
  tax_number: string
  credit_limit: string
  currency: CustomerCurrency
  is_active: boolean
}

export interface CustomerPayload {
  company_name: string
  contact_person: string
  email: string
  phone: string
  country: string
  address: string
  tax_number: string
  credit_limit: string
  currency: CustomerCurrency
  is_active?: boolean
}

export interface CustomerListParams {
  page?: number
  page_size?: number
  company_name?: string
  country?: string
  currency?: CustomerCurrency
  is_active?: boolean
}

export interface CustomerListResponse {
  count: number
  results: Customer[]
}

const CUSTOMER_API_URL = '/api/v1/customers/'

export const listCustomers = (params: CustomerListParams) =>
  get<CustomerListResponse>(CUSTOMER_API_URL, { params })

export const createCustomer = (payload: CustomerPayload) =>
  post<Customer, CustomerPayload>(CUSTOMER_API_URL, payload)

export const updateCustomer = (id: number, payload: CustomerPayload) =>
  patch<Customer, CustomerPayload>(`${CUSTOMER_API_URL}${id}/`, payload)

export const deleteCustomer = (id: number) => del<void>(`${CUSTOMER_API_URL}${id}/`)
