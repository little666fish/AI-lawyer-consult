import React from 'react'
import { View, Text, Button, ScrollView } from '@tarojs/components'
import { observer } from 'mobx-react'
import { ChatStore } from '../../stores'
import { MessageBubble, ChatInput, ConversationList, UserProfileSection } from '../../components'
import { useLanguage, useTheme } from '../../utils'
import './index.less'

const Index: React.FC = observer(() => {
  const [sidebarVisible, setSidebarVisible] = React.useState(false)
  const [showProfile, setShowProfile] = React.useState(false)
  const [scrollIntoViewId, setScrollIntoViewId] = React.useState('')
  
  // Theme and language hooks
  const { language, isChinese } = useLanguage()
  const { theme } = useTheme()

  // Auto scroll to bottom when new messages arrive
  React.useEffect(() => {
    if (ChatStore.activeConversation?.messages.length) {
      setTimeout(() => {
        setScrollIntoViewId('message-bottom')
        // Reset after scrolling
        setTimeout(() => setScrollIntoViewId(''), 100)
      }, 100)
    }
  }, [ChatStore.activeConversation?.messages.length])



  const handleToggleSidebar = () => {
    setSidebarVisible(!sidebarVisible)
  }

  const handleNewChat = () => {
    ChatStore.addConversation()
    setSidebarVisible(false)
  }

  const handleShowProfile = () => {
    setShowProfile(true)
    setSidebarVisible(false)
  }

  const handleSendMessage = (content: string, type: 'text' | 'image' | 'voice' = 'text') => {
    if (!content.trim()) return

    ChatStore.addMessage(content, 'user')
    
    // Simulate AI response after a delay
    setTimeout(() => {
      const responses = isChinese ? [
        "根据您的法律问题，我可以提供一些指导。但请注意，这是一般信息，不是具体的法律建议。",
        "这是一个有趣的法律问题。让我分析关键点并为您提供相关信息。",
        "我理解您的担忧。在这种情况下，考虑几个法律因素很重要。",
        "感谢您的问题。以下是您应该了解的关于这个法律问题的信息。",
        "这是一个常见的法律问题。让我为您分析相关的法律法规。"
      ] : [
        "Based on your legal question, I can provide some guidance. However, please note that this is general information and not specific legal advice.",
        "That's an interesting legal matter. Let me analyze the key points and provide you with relevant information.",
        "I understand your concern. In cases like this, it's important to consider several legal factors.",
        "Thank you for your question. Here's what you should know about this legal issue.",
        "This is a common legal question. Let me break down the relevant laws and regulations for you."
      ]
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)]
      ChatStore.addMessage(randomResponse, 'ai')
    }, 1500)
  }

  if (showProfile) {
    return <UserProfileSection onClose={() => setShowProfile(false)} />
  }

  return (
    <View className={`chat-app theme-container ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`}>
      {/* Sidebar Overlay */}
      {sidebarVisible && (
        <View 
          className="sidebar-overlay visible"
          onClick={() => setSidebarVisible(false)}
        />
      )}

      {/* Sidebar */}
      <View className={`sidebar ${sidebarVisible ? 'sidebar-visible' : ''}`}>
        <ConversationList 
          onNewChat={handleNewChat}
          onShowProfile={handleShowProfile}
        />
      </View>

      {/* Main Chat Area */}
      <View className="main-chat">
        {/* Header */}
        <View className="chat-header">
          <Button 
            className="menu-btn"
            onClick={handleToggleSidebar}
          >
            ☰
          </Button>
          
          <View className="header-info">
            <Text className="chat-title theme-text">
              {ChatStore.activeConversation?.title || (isChinese ? '新对话' : 'New Conversation')}
            </Text>
            <Text className="chat-subtitle theme-text-secondary">
              {isChinese ? 'AI法律助手' : 'AI Legal Assistant'}
            </Text>
          </View>
        </View>

        {/* Messages Area */}
        <ScrollView
          className="messages-container"
          scrollY
          scrollWithAnimation
          scrollIntoView={scrollIntoViewId}
        >
          <View className="messages-list">
            {ChatStore.activeConversation?.messages.length === 0 ? (
              <View className="empty-state">
                <View className="empty-icon">⚖️</View>
                <Text className="empty-title theme-title">
                  {isChinese ? '欢迎使用AI法律助手' : 'Welcome to Legal AI Assistant'}
                </Text>
                <Text className="empty-description theme-text-secondary">
                  {isChinese 
                    ? '向我提出任何法律问题，我将为您提供有用的指导和信息。'
                    : 'Ask me any legal question and I\'ll provide helpful guidance and information.'
                  }
                </Text>

              </View>
            ) : (
              ChatStore.activeConversation?.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                />
              ))
            )}
            <View id="message-bottom" />
          </View>
        </ScrollView>

        {/* Input Area */}
        <ChatInput onSendMessage={handleSendMessage} />
      </View>
    </View>
  )
})

export default Index
