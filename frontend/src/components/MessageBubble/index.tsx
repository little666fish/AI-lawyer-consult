import React from 'react'
import { View, Text, Image } from '@tarojs/components'
import { Message } from '../../stores/ChatStore'
import './index.less'

interface MessageBubbleProps {
  message: Message
  showAvatar?: boolean
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, showAvatar = true }) => {
  const isUser = message.type === 'user'
  
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const renderTypingAnimation = () => {
    if (!message.isTyping) return null
    
    return (
      <View className="typing-animation">
        <View className="typing-dot"></View>
        <View className="typing-dot"></View>
        <View className="typing-dot"></View>
      </View>
    )
  }

  const renderMessageContent = () => {
    if (message.isTyping) {
      return renderTypingAnimation()
    }

    return (
      <View className="message-content">
        {message.imageUrl && (
          <Image 
            src={message.imageUrl} 
            className="message-image"
            mode="aspectFit"
          />
        )}
        
        {message.voiceUrl && (
          <View className="voice-message">
            <View className="voice-icon">🎵</View>
            <Text className="voice-duration">Voice message</Text>
          </View>
        )}
        
        {message.content && (
          <Text className="message-text">{message.content}</Text>
        )}
      </View>
    )
  }

  return (
    <View className={`message-bubble ${isUser ? 'user-message' : 'ai-message'}`}>
      {!isUser && showAvatar && (
        <View className="avatar">
          <Text className="avatar-text">AI</Text>
        </View>
      )}
      
      <View className="message-wrapper">
        <View className="bubble-row">
          <View className={`bubble ${isUser ? 'user-bubble' : 'ai-bubble'}`}>
            {renderMessageContent()}
          </View>
          {isUser && showAvatar && (
            <View className="avatar user-avatar beside-bubble">
              <Text className="avatar-text">👤</Text>
            </View>
          )}
        </View>

        <View className="message-meta">
          <Text className="message-time">{formatTime(message.timestamp)}</Text>
          {isUser && (
            <Text className="message-status">✓</Text>
          )}
        </View>
      </View>
      

    </View>
  )
}

export default MessageBubble