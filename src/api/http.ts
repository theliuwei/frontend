import axios from 'axios'
import type { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'
import { ACCESS_KEY, AUTH_EXPIRED_EVENT, REFRESH_KEY } from '../auth/auth-context'
import i18n from '../i18n'
import { API_BASE_URL } from './client'
import { parseApiError } from './errors'
import { getTenantIdForRequests } from './tenantRequestContext'

export const getAccessToken = (): string | null => localStorage.getItem(ACCESS_KEY)
export const getRefreshToken = (): string | null => localStorage.getItem(REFRESH_KEY)

export const clearAuthTokens = () => {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

export class ApiRequestError extends Error {
  status?: number
  data?: unknown

  constructor(message: string, status?: number, data?: unknown) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.data = data
  }
}

export const http = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 30000,
  headers: {
    Accept: 'application/json',
  },
})

let refreshPromise: Promise<string | null> | null = null

const refreshAccessToken = async (): Promise<string | null> => {
  const refresh = getRefreshToken()
  if (!refresh) {
    return null
  }
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ access?: string; refresh?: string }>(
        `${API_BASE_URL || ''}/api/v1/auth/token/refresh/`,
        { refresh },
        { headers: { Accept: 'application/json' }, timeout: 30000 },
      )
      .then((res) => {
        const nextAccess = res.data?.access
        if (!nextAccess) {
          return null
        }
        localStorage.setItem(ACCESS_KEY, nextAccess)
        if (res.data?.refresh) {
          localStorage.setItem(REFRESH_KEY, res.data.refresh)
        }
        return nextAccess
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  const tenantId = getTenantIdForRequests()
  if (tenantId != null) {
    config.headers['X-Tenant-Id'] = String(tenantId)
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<unknown>) => {
    const status = error.response?.status
    const data = error.response?.data
    const config = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined

    if (status === 401 && config && !config._retry) {
      config._retry = true
      const nextAccess = await refreshAccessToken()
      if (nextAccess) {
        config.headers = config.headers ?? {}
        ;(config.headers as Record<string, string>).Authorization = `Bearer ${nextAccess}`
        return http.request(config)
      }
    }

    if (status === 401) {
      clearAuthTokens()
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }
    throw new ApiRequestError(
      data ? parseApiError(data) : error.message || i18n.t('common:apiErrors.fallback'),
      status,
      data,
    )
  },
)

export const request = async <T = unknown>(config: AxiosRequestConfig): Promise<T> => {
  const response = await http.request<T>(config)
  return response.data
}

export const get = <T = unknown>(
  url: string,
  config?: Omit<AxiosRequestConfig, 'url' | 'method'>,
) => request<T>({ ...config, url, method: 'GET' })

export const post = <T = unknown, D = unknown>(
  url: string,
  data?: D,
  config?: Omit<AxiosRequestConfig<D>, 'url' | 'method' | 'data'>,
) => request<T>({ ...config, url, data, method: 'POST' })

export const put = <T = unknown, D = unknown>(
  url: string,
  data?: D,
  config?: Omit<AxiosRequestConfig<D>, 'url' | 'method' | 'data'>,
) => request<T>({ ...config, url, data, method: 'PUT' })

export const patch = <T = unknown, D = unknown>(
  url: string,
  data?: D,
  config?: Omit<AxiosRequestConfig<D>, 'url' | 'method' | 'data'>,
) => request<T>({ ...config, url, data, method: 'PATCH' })

export const del = <T = unknown>(
  url: string,
  config?: Omit<AxiosRequestConfig, 'url' | 'method'>,
) => request<T>({ ...config, url, method: 'DELETE' })
