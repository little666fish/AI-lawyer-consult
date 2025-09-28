import { Button, View, Text } from '@tarojs/components'
import Taro, { useLoad } from '@tarojs/taro'
import { useState } from 'react'
import './index.less'
import { phoneNumberLogin, wechatQrLogin } from '../../utils/auth'
import { useLanguage, useTheme } from '../../utils'

export default function LoginPage() {
  // const [loading, setLoading] = useState(false)
  const [user, setUser]= useState<any>(null)
  const { isChinese, toggleLanguage } = useLanguage()
  const { theme, toggleTheme } = useTheme()

  useLoad(() => {})

  // const handleScanQr = async () => {
  //   try {
  //     const scanRes = await Taro.scanCode({ onlyFromCamera: true })
  //     const result = scanRes.result || ''
  //     if (!result) {
  //       Taro.showToast({ title: isChinese ? '未识别到二维码' : 'QR code not recognized', icon: 'none' })
  //       return
  //     }
  //     setLoading(true)
  //     await wechatQrLogin(result)
  //     Taro.showToast({ title: isChinese ? '登录成功' : 'Login successful', icon: 'success' })
  //     setTimeout(() => {
  //       Taro.switchTab({ url: '/pages/index/index' })
  //     }, 300)
  //   } catch (e: any) {
  //     if (e?.errMsg?.includes('cancel')) {
  //       Taro.showToast({ title: isChinese ? '已取消扫码' : 'Scan cancelled', icon: 'none' })
  //     } else {
  //       Taro.showToast({ title: isChinese ? '登录失败' : 'Login failed', icon: 'none' })
  //     }
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  // const handleGetPhoneNumber = async (e: any) => {
  //   const { errMsg, encryptedData, iv } = e?.detail || {}
  //   if (errMsg && !errMsg.includes('ok')) {
  //     Taro.showToast({ title: isChinese ? '授权失败，请使用手机号登录' : 'Authorization failed, please login by phone', icon: 'none' })
  //     return
  //   }
  //   if (!encryptedData || !iv) {
  //     Taro.showToast({ title: isChinese ? '未获取到手机号信息' : 'Phone number not retrieved', icon: 'none' })
  //     return
  //   }
  //   try {
  //     setLoading(true)
  //     await phoneNumberLogin(encryptedData, iv)
  //     Taro.showToast({ title: isChinese ? '登录成功' : 'Login successful', icon: 'success' })
  //     setTimeout(() => {
  //       Taro.switchTab({ url: '/pages/index/index' })
  //     }, 300)
  //   } catch (error) {
  //     Taro.showToast({ title: isChinese ? '登录失败' : 'Login failed', icon: 'none' })
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  const goPhoneOtp = () => {
    Taro.navigateTo({ url: '/pages/login/phone-otp' })
  }
  
  // wechatLogin get openid and session_key
  const handleWxLogin = async () => {
    try {
      // 1. first get user info to display avatar and nickname
      const userProfile = await Taro.getUserProfile({
        desc: '用于完善用户资料'
      })
      
      if (!userProfile.userInfo) {
        Taro.showToast({title:"获取用户信息失败",icon:"none"})
        return
      }
  
      // 2. get code
      const {code} = await Taro.login()
      if(!code){
        Taro.showToast({title:"登录失败，请重试",icon:"none"})
        return
      }
  
      // 3. send to backend to get token and user info
      const resp = await Taro.request({
        url: "http://localhost:8080/api/auth/wx_login",
        method: "POST",
        data: {
          code,
          userInfo: {
            nickName: userProfile.userInfo.nickName,
            avatarUrl: userProfile.userInfo.avatarUrl
          }
        }
      })
      
      if(resp.data.success){
        Taro.setStorageSync('token', resp.data.data.token)
        setUser(resp.data.data.userInfo)
        Taro.showToast({title:"登录成功",icon:"success"})
        setTimeout(() => {
          // 将 switchTab 改为 redirectTo
          Taro.redirectTo({ url: '/pages/index/index' })
        }, 1000)
      }
    } catch(err) {
      console.error("微信登录失败", err)
      Taro.showToast({title:"登录出错",icon:"none"})
    }
  }

  // get user phonenumber
  const handleBindPhone = async (e) => {
    if(e.detail.errMsg !== "getPhoneNumber:ok"){
      Taro.showToast({title:"未授权手机号",icon:"none"})
      return
    }
    const {encryptedData, iv} = e.detail
    try {
      const resp = await Taro.request({
        url: "http://localhost:8080/api/auth/bind_phone",  // 修复URL错误
        method: "POST",
        data: {
          encryptedData,
          iv,
          openid: user?.openid,
        }
      })
      if(resp.data.success){
        Taro.showToast({title:"手机号绑定成功",icon:"success"})
        // 更新用户信息
        setUser({
          ...user,
          phone_number: resp.data.data.phone_number
        })
      }
    }catch(err){
      console.error("手机号绑定失败",err)
      Taro.showToast({title:"绑定失败",icon:"none"})
    }
  }

  return (
    <View className='login-page'>
      <View className='login-container'>
        <View className='lang-toggle' style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <Button size='mini' onClick={toggleTheme}>{theme === 'dark' ? '🌙' : '☀️'}</Button>
          <Button size='mini' onClick={toggleLanguage}>{isChinese ? 'English' : '中文'}</Button>
        </View>
        <View className='brand'>
          <Text className='title'>{isChinese ? '法律咨询助手' : 'Legal Consulting Assistant'}</Text>
          <Text className='subtitle'>{isChinese ? '\n企业级合规 · 安全可靠' : '\nEnterprise-grade compliance · Secure and reliable'}</Text>
        </View>
        <View className='card'>
          {/* <Button className='btn primary' disabled={loading} onClick={handleScanQr}>{isChinese ? '扫码登录' : 'Login with QR code'}</Button> */}
          {/* <Button className='btn' openType='getPhoneNumber' disabled={loading} onGetPhoneNumber={handleGetPhoneNumber}>{isChinese ? '手机号快捷登录' : 'Quick login by Wechat'}</Button> */}
          {/* <View className='divider'><Text>{isChinese ? '或' : 'or'}</Text></View> */}
          {/* <Button className='btn ghost' disabled={loading} onClick={goPhoneOtp}>{isChinese ? '手机号验证码登录' : 'Login by phone OTP'}</Button> */}
          <Button className='btnwechat' onClick={handleWxLogin}>{isChinese ? '微信一键登录' : 'Quick login by Wechat'}</Button>
          {user && (
            <Button openType="getPhoneNumber" onGetPhoneNumber={handleBindPhone}>Bind phone number</Button>
          )}

          <Text className='hint'>{isChinese ? '登录即表示同意《用户协议》和《隐私政策》' : 'By logging in, you agree to the User Agreement and Privacy Policy'}</Text>
        </View>
      </View>
    </View>
  )
}


