import Taro from '@tarojs/taro'
import { postJson, setAuthToken } from './request'

interface LoginResponse {
  token: string
}

export async function wechatQrLogin(qrLoginTokenOrUrl: string) {
  const loginRes = await Taro.login()
  const code = loginRes.code
  const payload = { code, login_token: qrLoginTokenOrUrl }
  const { data } = await postJson<LoginResponse>('/api/auth/wechat-qr-login', payload)
  if (data?.token) {
    setAuthToken(data.token)
  }
  return data
}

export async function phoneNumberLogin(encryptedData: string, iv: string) {
  const loginRes = await Taro.login()
  const code = loginRes.code
  const payload = { code, encryptedData, iv }
  const { data } = await postJson<LoginResponse>('/api/auth/phone-login', payload)
  if (data?.token) {
    setAuthToken(data.token)
  }
  return data
}

export function isAuthenticated(): boolean {
  try {
    const token = Taro.getStorageSync('token')
    return !!token
  } catch (e) {
    return false
  }
}


