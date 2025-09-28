import React, { useState } from 'react'
import { View, Text, Image, Input } from '@tarojs/components'
import { Button } from '@nutui/nutui-react-taro'
import Taro from '@tarojs/taro'
import { useLanguage, useTheme } from '../../utils'
import './index.less'

const EditProfile: React.FC = () => {
  const { isChinese } = useLanguage()
  const { theme } = useTheme()

  // Mock initial values; in real app, fetch from store/api
  const [avatar, setAvatar] = useState('')
  const [nickName, setNickName] = useState(isChinese ? '昵称' : 'Nickname')

  const handleChooseAvatar = async () => {
    try {
      const res = await Taro.chooseImage({ count: 1 })
      const path = res?.tempFilePaths?.[0]
      if (path) setAvatar(path)
    } catch (e) {
      Taro.showToast({ title: isChinese ? '选择头像失败' : 'Failed to choose image', icon: 'error' })
    }
  }

  const handleSave = async () => {
    // TODO: call API to save avatar + nickname
    Taro.showToast({
      title: isChinese ? '资料已更新' : 'Profile updated',
      icon: 'success',
      duration: 2000
    })
    Taro.navigateBack()
  }

  const handleLogout = () => {
    Taro.showModal({
      title: isChinese ? '确认退出' : 'Confirm Logout',
      content: isChinese ? '确定要退出登录吗？' : 'Are you sure you want to logout?',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({
            title: isChinese ? '已退出登录' : 'Logged out successfully',
            icon: 'success',
            duration: 2000
          })
          Taro.navigateBack()
        }
      }
    })
  }

  return (
    <View className={`edit-profile-page theme-container ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      <View className="header">
        <Text className="title">{isChinese ? '编辑资料' : 'Edit Profile'}</Text>
        <Button className="close-btn" onClick={() => Taro.navigateBack()}>✕</Button>
      </View>

      <View className="content">
        <View className="avatar-section">
          <Text className="label">{isChinese ? '头像' : 'Avatar'}</Text>
          <View className="avatar-wrapper">
            {avatar ? (
              <Image className="avatar-image" src={avatar} />
            ) : (
              <View className="avatar-placeholder">
                <Text>🙂</Text>
              </View>
            )}
          </View>
          <Button className="choose-btn theme-button" onClick={handleChooseAvatar}>
            {isChinese ? '选择头像' : 'Choose Avatar'}
          </Button>
        </View>

        <View className="field">
          <Text className="label">{isChinese ? '昵称' : 'Nickname'}</Text>
          <Input
            className="input"
            value={nickName}
            onInput={(e) => setNickName(e.detail.value)}
            placeholder={isChinese ? '输入昵称' : 'Enter nickname'}
          />
        </View>

        <Button className="save-btn theme-button primary" onClick={handleSave}>
          {isChinese ? '保存' : 'Save'}
        </Button>


      </View>
    </View>
  )
}

export default EditProfile