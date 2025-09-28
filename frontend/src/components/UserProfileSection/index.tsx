import React, { useState } from 'react'
import { View, Text, Button, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { observer } from 'mobx-react'
import { ChatStore } from '../../stores'
import { useTheme } from '../../utils'
import './index.less'

interface UserProfileSectionProps {
  onClose?: () => void
}

const UserProfileSection: React.FC<UserProfileSectionProps> = observer(({ onClose }) => {
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState(false)
  const { theme } = useTheme()

  const handleUpgrade = () => {
    setShowPaymentModal(true)
  }

  const handlePayment = () => {
    // Simulate payment processing
    setTimeout(() => {
      setPaymentSuccess(true)
      ChatStore.updateUser({ subscriptionType: 'pro' })
      
      setTimeout(() => {
        setShowPaymentModal(false)
        setPaymentSuccess(false)
        Taro.showToast({
          title: 'Upgrade Successful!',
          icon: 'success',
          duration: 2000
        })
      }, 2000)
    }, 1500)
  }

  const handleManageSubscription = () => {
    Taro.navigateTo({
      url: '/pages/supsciption-management/index'
    })
    onClose?.()
  }

  const handleEditProfile = () => {
    Taro.navigateTo({
      url: '/pages/edit-profile/index'
    })
    onClose?.()
  }

  const handleLogout = () => {
    Taro.showModal({
      title: 'Confirm Logout',
      content: 'Are you sure you want to logout?',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({
            title: 'Logged out successfully',
            icon: 'success',
            duration: 2000
          })
          Taro.navigateBack()
        }
      }
    })
  }

  const renderPaymentModal = () => {
    if (!showPaymentModal) return null

    return (
      <View className="payment-modal-overlay">
        <View className="payment-modal">
          {!paymentSuccess ? (
            <>
              <Text className="modal-title">Upgrade to Pro</Text>
              <View className="pricing-info">
                <Text className="price">¥99/month</Text>
                <Text className="price-description">Unlimited conversations and priority support</Text>
              </View>
              
              <View className="features-list">
                <View className="feature-item">
                  <Text className="feature-icon">✓</Text>
                  <Text className="feature-text">Unlimited chat messages</Text>
                </View>
                <View className="feature-item">
                  <Text className="feature-icon">✓</Text>
                  <Text className="feature-text">Priority AI responses</Text>
                </View>
                <View className="feature-item">
                  <Text className="feature-icon">✓</Text>
                  <Text className="feature-text">Advanced legal analysis</Text>
                </View>
                <View className="feature-item">
                  <Text className="feature-icon">✓</Text>
                  <Text className="feature-text">24/7 support</Text>
                </View>
              </View>

              <View className="modal-actions">
                <Button 
                  className="btn btn-secondary"
                  onClick={() => setShowPaymentModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="btn btn-primary"
                  onClick={handlePayment}
                >
                  Pay Now
                </Button>
              </View>
            </>
          ) : (
            <View className="payment-success">
              <Text className="success-icon">🎉</Text>
              <Text className="success-title">Payment Successful!</Text>
              <Text className="success-message">Welcome to Pro! Enjoy unlimited access.</Text>
            </View>
          )}
        </View>
      </View>
    )
  }

  return (
    <View className={`user-profile-section theme-container ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      {/* Header */}
      <View className="profile-header">
        <Text className="header-title">Profile</Text>
        {onClose && (
          <Button 
            className="close-btn"
            onClick={onClose}
          >
            ✕
          </Button>
        )}
      </View>

      {/* User Info */}
      <View className="user-info">
        <View className="user-avatar-large">
          {ChatStore.user.avatar ? (
            <Image 
              src={ChatStore.user.avatar} 
              className="avatar-image"
              mode="aspectFill"
            />
          ) : (
            <Text className="avatar-placeholder">👤</Text>
          )}
        </View>
        
        <Text className="user-name">{ChatStore.user.name}</Text>
        <Text className="user-email">john.doe@example.com</Text>
        
        <Button 
          className="edit-profile-btn"
          onClick={handleEditProfile}
        >
          Edit Profile
        </Button>
      </View>

      {/* Subscription Status */}
      <View className="subscription-section">
        <View className="section-header">
          <Text className="section-title">Subscription</Text>
        </View>
        
        <View className="subscription-card">
          <View className="subscription-info">
            <View className="subscription-badge">
              <Text className={`badge-text ${ChatStore.user.subscriptionType}`}>
                {ChatStore.user.subscriptionType === 'pro' ? 'PRO' : 'FREE'}
              </Text>
            </View>
            
            <View className="subscription-details">
              <Text className="subscription-title">
                {ChatStore.user.subscriptionType === 'pro' ? 'Pro Plan' : 'Free Plan'}
              </Text>
              <Text className="subscription-description">
                {ChatStore.user.subscriptionType === 'pro' 
                  ? 'Unlimited conversations and priority support'
                  : 'Limited to 10 conversations per day'
                }
              </Text>
            </View>
          </View>
          
          {ChatStore.user.subscriptionType === 'free' ? (
            <Button 
              className="upgrade-btn"
              onClick={() => Taro.navigateTo({ url: '/pages/supsciption-management/index' })}
            >
              Manage Subscription
            </Button>
          ) : (
            <Button 
              className="manage-btn"
              onClick={handleManageSubscription}
            >
              Manage Subscription
            </Button>
          )}
        </View>
      </View>

      {/* Footer */}
      <View className="profile-footer">
        <Button className="footer-btn">
          Help & Support
        </Button>
        <Button className="footer-btn">
          Privacy Policy
        </Button>
        <Button className="footer-btn logout-btn" onClick={handleLogout}>
          Sign Out
        </Button>
      </View>

      {/* Payment Modal */}
      {renderPaymentModal()}
    </View>
  )
})

export default UserProfileSection