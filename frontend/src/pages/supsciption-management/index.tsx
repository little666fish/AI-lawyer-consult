import React, { useState } from 'react'
import { View, Text, Image } from '@tarojs/components'
import { Button, Dialog } from '@nutui/nutui-react-taro'
import Taro from '@tarojs/taro'
import { useLanguage, useTheme } from '../../utils'
import './index.less'

const Profile: React.FC = () => {
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly' | null>(null)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false)
  
  // Theme and language hooks
  const { language, isChinese } = useLanguage()
  const { theme } = useTheme()

  // Mock user data with language support
  const userInfo = {
    name: isChinese ? '张三' : 'John Doe',
    avatar: '',
    email: isChinese ? 'zhangsan@example.com' : 'john.doe@example.com',
    subscription: {
      type: 'free', // 'free', 'premium', 'pro'
      expiryDate: null,
      remainingQueries: 10
    }
  }

  const subscriptionPlans = [
    {
      id: 'monthly',
      name: isChinese ? '月度会员' : 'Monthly Plan',
      price: '29.9',
      period: isChinese ? '月' : 'month',
      features: isChinese 
        ? ['无限次对话', '优先响应', '高级AI模型', '文件上传']
        : ['Unlimited chats', 'Priority response', 'Advanced AI model', 'File upload']
    },
    {
      id: 'yearly',
      name: isChinese ? '年度会员' : 'Yearly Plan',
      price: '299',
      period: isChinese ? '年' : 'year',
      originalPrice: '358.8',
      features: isChinese 
        ? ['无限次对话', '优先响应', '高级AI模型', '文件上传', '专属客服']
        : ['Unlimited chats', 'Priority response', 'Advanced AI model', 'File upload', 'Dedicated support']
    }
  ]

  const handleUpgrade = (planId: 'monthly' | 'yearly') => {
    setSelectedPlan(planId)
    setShowPaymentDialog(true)
  }

  const handlePayment = async () => {
    if (!selectedPlan) return
    
    setIsProcessingPayment(true)
    
    // Mock payment process
    try {
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      Taro.showToast({
        title: isChinese ? '支付成功！会员已激活' : 'Payment successful! Membership activated',
        icon: 'success',
        duration: 2000
      })
      
      setShowPaymentDialog(false)
      setSelectedPlan(null)
      
      // In a real app, you would update the user's subscription status here
      
    } catch (error) {
      Taro.showToast({
        title: isChinese ? '支付失败，请重试' : 'Payment failed, please try again',
        icon: 'error',
        duration: 2000
      })
    } finally {
      setIsProcessingPayment(false)
    }
  }

  const handleLogout = () => {
    Taro.showModal({
      title: isChinese ? '确认退出' : 'Confirm Logout',
      content: isChinese ? '确定要退出登录吗？' : 'Are you sure you want to logout?',
      success: (res) => {
        if (res.confirm) {
          // Mock logout
          Taro.showToast({
            title: isChinese ? '已退出登录' : 'Logged out successfully',
            icon: 'success',
            duration: 2000
          })
          
          // Navigate back to login or main page
          Taro.navigateBack()
        }
      }
    })
  }

  const getSubscriptionStatusText = () => {
    switch (userInfo.subscription.type) {
      case 'premium':
        return isChinese ? '月度会员' : 'Monthly Member'
      case 'pro':
        return isChinese ? '年度会员' : 'Yearly Member'
      default:
        return isChinese ? '免费用户' : 'Free User'
    }
  }

  const getSubscriptionStatusColor = () => {
    switch (userInfo.subscription.type) {
      case 'premium':
      case 'pro':
        return 'premium'
      default:
        return 'free'
    }
  }

  return (
    <View className={`profile-page theme-container ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      {/* User Info Section */}
      <View className="user-info-section">
        <View className="user-avatar">
          {userInfo.avatar ? (
            <Image src={userInfo.avatar} className="avatar-image" />
          ) : (
            <View className="avatar-placeholder">
              <Text className="avatar-text">{userInfo.name.charAt(0)}</Text>
            </View>
          )}
        </View>
        
        <View className="user-details">
          <Text className="user-name">{userInfo.name}</Text>
          <Text className="user-email">{userInfo.email}</Text>
          
          <View className={`subscription-status ${getSubscriptionStatusColor()}`}>
            <Text className="status-text">{getSubscriptionStatusText()}</Text>
          </View>

        </View>
      </View>

      {/* Usage Stats */}
      <View className="usage-section">
        <Text className="section-title theme-subtitle">
          {isChinese ? '使用统计' : 'Usage Statistics'}
        </Text>
        
        <View className="usage-card">
          <View className="usage-item">
            <Text className="usage-label">
              {isChinese ? '剩余查询次数' : 'Remaining Queries'}
            </Text>
            <Text className="usage-value">
              {userInfo.subscription.remainingQueries}
            </Text>
          </View>
          
          <View className="usage-item">
            <Text className="usage-label">
              {isChinese ? '会员到期时间' : 'Membership Expiry'}
            </Text>
            <Text className="usage-value">{userInfo.subscription.expiryDate}</Text>
          </View>
        </View>
      </View>

      {/* Subscription Plans */}
      {userInfo.subscription.type === 'free' && (
        <View className="subscription-section">
          <Text className="section-title theme-subtitle">
            {isChinese ? '升级会员' : 'Upgrade Membership'}
          </Text>
          
          <View className="plans-container">
            {subscriptionPlans.map((plan) => (
              <View key={plan.id} className="plan-card">
                <View className="plan-header">
              <Text className="plan-name">{plan.name}</Text>
              <View className="plan-price">
                <Text className="price">¥{plan.price}</Text>
                <Text className="period">/{plan.period}</Text>
              </View>
              {plan.originalPrice && (
                <Text className="original-price">
                  {isChinese ? '原价' : 'Original'} ¥{plan.originalPrice}
                </Text>
              )}
            </View>
                
                <View className="plan-features">
                   {plan.features.map((feature, index) => (
                     <View key={index} className="feature-item">
                       <Text className="feature-icon">✓</Text>
                       <Text className="feature-text">{feature}</Text>
                     </View>
                   ))}
                 </View>
                
                <Button 
                  className="upgrade-btn theme-button"
                  type="primary"
                  onClick={() => handleUpgrade(plan.id as 'monthly' | 'yearly')}
                >
                  {isChinese ? '立即升级' : 'Upgrade Now'}
                </Button>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Payment Dialog */}
      <Dialog
        visible={showPaymentDialog}
        title={isChinese ? '确认支付' : 'Confirm Payment'}
        onClose={() => setShowPaymentDialog(false)}
        footer={
          <View className="dialog-footer">
            <Button 
              className="cancel-btn"
              onClick={() => setShowPaymentDialog(false)}
            >
              {isChinese ? '取消' : 'Cancel'}
            </Button>
            <Button 
              className="confirm-btn"
              type="primary"
              loading={isProcessingPayment}
              onClick={handlePayment}
            >
              {isProcessingPayment 
                ? (isChinese ? '处理中...' : 'Processing...') 
                : (isChinese ? '确认支付' : 'Confirm Payment')
              }
            </Button>
          </View>
        }
      >
        <View className="payment-content">
          {selectedPlan && (
            <View className="payment-details">
              <Text className="payment-plan">
                {subscriptionPlans.find(p => p.id === selectedPlan)?.name}
              </Text>
              <Text className="payment-amount">
                ¥{subscriptionPlans.find(p => p.id === selectedPlan)?.price}
              </Text>
              <Text className="payment-note">
                {isChinese 
                  ? '支付成功后立即生效，可随时取消'
                  : 'Takes effect immediately after payment, can be cancelled anytime'
                }
              </Text>
            </View>
          )}
        </View>
      </Dialog>

    </View>
  )
}

export default Profile