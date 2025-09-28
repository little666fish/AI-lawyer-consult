import { Button, Input, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useEffect, useRef, useState } from 'react'
import '../login/index.less'
import { useLanguage, useTheme } from '../../utils'

export default function PhoneOtpPage() {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const { isChinese, toggleLanguage } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const [cooldown, setCooldown] = useState(0)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const requestOtp = async () => {
    if (!/^1\d{10}$/.test(phone)) {
      Taro.showToast({ title: isChinese ? '请输入正确手机号' : 'Please enter a valid phone number', icon: 'none' })
      return
    }
    try {
      setLoading(true)
      await Taro.request({ url: '/api/auth/send-otp', method: 'POST', data: { phone } })
      Taro.showToast({ title: isChinese ? '验证码已发送' : 'OTP sent', icon: 'none' })
      setCooldown(60)
    } catch (e) {
      Taro.showToast({ title: isChinese ? '发送失败' : 'Send failed', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  const submitOtp = async () => {
    if (!code) {
      Taro.showToast({ title: isChinese ? '请输入验证码' : 'Please enter the OTP code', icon: 'none' })
      return
    }
    try {
      setLoading(true)
      const res = await Taro.request<{ token: string }>({ url: '/api/auth/phone-otp-login', method: 'POST', data: { phone, code } })
      if ((res?.data as any)?.token) {
        Taro.setStorageSync('token', (res.data as any).token)
        Taro.switchTab({ url: '/pages/index/index' })
      } else {
        Taro.showToast({ title: isChinese ? '登录失败' : 'Login failed', icon: 'none' })
      }
    } catch (e) {
      Taro.showToast({ title: isChinese ? '登录失败' : 'Login failed', icon: 'none' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (cooldown <= 0) {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      return
    }
    timerRef.current = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [cooldown])

  return (
    <View className='login-page'>
      <View className='login-container'>
        <View className='lang-toggle' style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <Button size='mini' onClick={toggleTheme}>{theme === 'dark' ? '🌙' : '☀️'}</Button>
          <Button size='mini' onClick={toggleLanguage}>{isChinese ? 'English' : '中文'}</Button>
        </View>
        <View className='brand'>
          <text className='title'>{isChinese ? '手机号登录' : 'Phone Login'}</text>
        </View>
        <View className='card'>
          <View className='field'>
            <Input className='input' type='number' placeholder={isChinese ? '请输入手机号' : 'Enter phone number'} value={phone} onInput={(e) => setPhone(e.detail.value)} />
          </View>
          <View className='otp-row field'>
            <Input className='input' placeholder={isChinese ? '输入验证码' : 'Enter OTP code'} value={code} onInput={(e) => setCode(e.detail.value)} />
            <Button className='send-btn' size='mini' disabled={loading || cooldown > 0} onClick={requestOtp}>
              {cooldown > 0 ? `${cooldown}s` : (isChinese ? '获取验证码' : 'Send OTP')}
            </Button>
          </View>
          <Button className='btn primary' disabled={loading} onClick={submitOtp}>{isChinese ? '登录' : 'Login'}</Button>
        </View>
      </View>
    </View>
  )
}


