import Taro from '@tarojs/taro'

export interface HttpResponse<T> {
  data: T
  statusCode: number
  header: Record<string, string>
}

// Avoid referencing process.env at runtime in Mini Program (process may be undefined)
const BASE_URL = (typeof process !== 'undefined' && (process as any)?.env?.TARO_APP_API_BASE_URL) || ''

export function getAuthToken(): string | null {
  try {
    return Taro.getStorageSync('token') || null
  } catch (e) {
    return null
  }
}

export function setAuthToken(token: string): void {
  try {
    Taro.setStorageSync('token', token)
  } catch (e) {}
}

export async function request<T = any>(options: {
  url: string
  method?: keyof Taro.request.Method
  data?: any
  headers?: Record<string, string>
  showLoading?: boolean
}): Promise<HttpResponse<T>> {
  const { url, method = 'GET', data, headers = {}, showLoading = true } = options
  const token = getAuthToken()
  const fullUrl = url.startsWith('http') ? url : `${BASE_URL}${url}`
  if (showLoading) {
    Taro.showLoading({ title: '加载中...' })
  }
  try {
    const res = await Taro.request<T>({
      url: fullUrl,
      method: method as any,
      data,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    })
    return { data: res.data as unknown as T, statusCode: res.statusCode || 0, header: res.header || {} }
  } catch (error: any) {
    Taro.showToast({ title: error?.errMsg || '网络错误', icon: 'none' })
    throw error
  } finally {
    if (showLoading) {
      Taro.hideLoading()
    }
  }
}

export async function postJson<T = any>(url: string, data?: any, headers?: Record<string, string>) {
  return request<T>({ url, method: 'POST', data, headers })
}


