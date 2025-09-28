import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView, Input } from '@tarojs/components'
import { observer } from 'mobx-react'
import { ChatStore } from '../../stores'
import { Conversation } from '../../stores/ChatStore'
import { useLanguage, useTheme } from '../../utils'
import './index.less'

interface ConversationListProps {
  onConversationSelect?: (conversationId: string) => void
  onNewChat?: () => void
  onShowProfile?: () => void
}

const ConversationList: React.FC<ConversationListProps> = observer(({ 
  onConversationSelect,
  onNewChat,
  onShowProfile 
}) => {
  const { language, isChinese, toggleLanguage } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const [showSettings, setShowSettings] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleConversationClick = (conversationId: string) => {
    ChatStore.setActiveConversation(conversationId)
    if (onConversationSelect) {
      onConversationSelect(conversationId)
    }
  }

  const handleNewChat = () => {
    ChatStore.addConversation()
    if (onNewChat) {
      onNewChat()
    }
  }

  const formatLastMessageTime = (timestamp: number) => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / (1000 * 60))
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))

    if (minutes < 1) return isChinese ? '刚刚' : 'Just now'
    if (minutes < 60) return `${minutes}${isChinese ? '分钟前' : 'm ago'}`
    if (hours < 24) return `${hours}${isChinese ? '小时前' : 'h ago'}`
    if (days < 7) return `${days}${isChinese ? '天前' : 'd ago'}`
    
    const date = new Date(timestamp)
    return date.toLocaleDateString(isChinese ? 'zh-CN' : 'en-US', { 
      month: 'short', 
      day: 'numeric' 
    })
  }

  const getLastMessage = (conversation: Conversation) => {
    if (conversation.messages.length === 0) {
      return isChinese ? '暂无消息' : 'No messages yet'
    }
    
    const lastMessage = conversation.messages[conversation.messages.length - 1]
    
    if (lastMessage.imageUrl) {
      return isChinese ? '📷 图片' : '📷 Image'
    }
    
    if (lastMessage.voiceUrl) {
      return isChinese ? '🎵 语音消息' : '🎵 Voice message'
    }
    
    return lastMessage.content.length > 50 
      ? lastMessage.content.substring(0, 50) + '...'
      : lastMessage.content
  }

  const renderConversationItem = (conversation: Conversation) => {
    const isActive = conversation.id === ChatStore.activeConversationId
    const lastMessage = getLastMessage(conversation)
    const lastMessageTime = formatLastMessageTime(conversation.lastMessageTime)

    return (
      <View
        key={conversation.id}
        className={`conversation-item ${isActive ? 'active' : ''} theme-surface`}
        onClick={() => handleConversationClick(conversation.id)}
      >
        <View className="conversation-avatar">
          <Text className="avatar-text">💬</Text>
        </View>
        
        <View className="conversation-content">
          <View className="conversation-header">
            <Text className="conversation-title theme-text">{conversation.title}</Text>
            <Text className="conversation-time theme-text-secondary">{lastMessageTime}</Text>
          </View>
          
          <Text className="conversation-preview theme-text-secondary">{lastMessage}</Text>
        </View>
        
        {isActive && (
          <View className="active-indicator"></View>
        )}
      </View>
    )
  }

  return (
    <View className="conversation-list theme-surface">


      {/* Search Bar */}
      <View className="search-input theme-input">
        <Input
          className="search-field"
          type="text"
          value={searchQuery}
          onInput={(e) => setSearchQuery((e.detail as any).value || '')}
          placeholder={isChinese ? '搜索对话' : 'Search conversation'}
          confirmType="search"
          cursorSpacing={8}
        />
        <View
          className="search-new-btn theme-button"
          onClick={handleNewChat}
        >
          <Text className="new-icon">＋</Text>
        </View>
      </View>

      {/* Conversations List */}
      <ScrollView 
        className="conversations-scroll"
        scrollY
        enhanced
        showScrollbar={false}
      >
        {ChatStore.hasConversations ? (
          (searchQuery
            ? ChatStore.sortedConversations.filter((c) => {
                const title = (c.title || '').toLowerCase()
                const last = (c.messages.length
                  ? (c.messages[c.messages.length - 1].content || '')
                  : ''
                ).toLowerCase()
                const q = searchQuery.toLowerCase()
                return title.includes(q) || last.includes(q)
              })
            : ChatStore.sortedConversations
          ).map(renderConversationItem)
        ) : (
          <View className="empty-state">
            <Text className="empty-icon">💭</Text>
            <Text className="empty-title theme-text">
              {isChinese ? '暂无对话' : 'No conversations yet'}
            </Text>
            <Text className="empty-subtitle theme-text-secondary">
              {isChinese ? '开始新对话' : 'Start a new chat to begin'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Settings Panel */}
      {showSettings && (
        <View className="settings-panel">
          <View className="settings-header">
            <Text className="settings-title theme-text">
              {isChinese ? '设置' : 'Settings'}
            </Text>
            <View 
              className="close-settings-btn"
              onClick={() => setShowSettings(false)}
            >
              <Text className="close-icon">✕</Text>
            </View>
          </View>
          
          <View className="settings-content">
            {/* Theme Setting */}
            <View className="setting-item" onClick={toggleTheme}>
              <View className="setting-info">
                <Text className="setting-icon">🌙</Text>
                <View className="setting-details">
                  <Text className="setting-title theme-text">
                    {isChinese ? '主题' : 'Theme'}
                  </Text>
                  <Text className="setting-subtitle theme-text-secondary"> 
                    {theme === 'dark' 
                      ? (isChinese ? '深色模式' : ' Dark Mode')
                      : (isChinese ? '浅色模式' : ' Light Mode')
                    }
                  </Text>
                </View>
              </View>
            </View>

            {/* Language Setting */}
            <View className="setting-item" onClick={toggleLanguage}>
              <View className="setting-info">
                <Text className="setting-icon">🌐</Text>
                <View className="setting-details">
                  <Text className="setting-title theme-text">
                    {isChinese ? '语言' : 'Language'}
                  </Text>
                  <Text className="setting-subtitle theme-text-secondary">
                    {isChinese ? ' 中文' : ' English'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Footer */}
      <View className="conversation-footer">
        <View 
          className="footer-item profile-item"
          onClick={onShowProfile}
        >
          <Text className="footer-icon">👤</Text>
          <Text className="footer-text theme-text">
            {isChinese ? '个人资料' : 'Profile'}
          </Text>
        </View>
        
        <View 
          className="footer-item settings-item"
          onClick={() => setShowSettings(!showSettings)}
        >
          <Text className="footer-icon">⚙️</Text>
          <Text className="footer-text theme-text">
            {isChinese ? '设置' : 'Settings'}
          </Text>
        </View>
      </View>
    </View>
  )
})

export default ConversationList