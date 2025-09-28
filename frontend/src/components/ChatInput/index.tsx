import React, { useState, useRef } from 'react'
import { View, Textarea, Button, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { observer } from 'mobx-react'
import { ChatStore } from '../../stores'
import './index.less'

interface ChatInputProps {
  onSendMessage?: (content: string, type?: 'text' | 'image' | 'voice') => void
  placeholder?: string
}

const ChatInput: React.FC<ChatInputProps> = observer(({ 
  onSendMessage, 
  placeholder = "Type a message..." 
}) => {
  const [inputHeight, setInputHeight] = useState(80)
  const textareaRef = useRef<any>(null)

  const handleInput = (e: any) => {
    const value = e.detail.value
    ChatStore.setCurrentInput(value)
  }

  const handleLineChange = (e: any) => {
    const { height } = e.detail
    const newHeight = Math.min(Math.max(height, 80), 200) // Min 80rpx, Max 200rpx
    setInputHeight(newHeight)
  }

  const handleSend = () => {
    const message = ChatStore.currentInput.trim()
    if (!message && !ChatStore.selectedImage) return

    if (ChatStore.selectedImage) {
      if (onSendMessage) {
        onSendMessage(message || 'Image', 'image')
      }
      ChatStore.clearSelectedImage()
    } else {
      if (onSendMessage) {
        onSendMessage(message, 'text')
      }
    }

    ChatStore.setCurrentInput('')
    setInputHeight(80)
  }

  const handleVoiceStart = () => {
    ChatStore.startRecording()
    Taro.vibrateShort() // Haptic feedback
  }

  const handleVoiceEnd = () => {
    if (ChatStore.isRecording && ChatStore.recordingDuration > 1) {
      // Only send if recording was longer than 1 second
      if (onSendMessage) {
        onSendMessage(`Voice message (${ChatStore.recordingDuration}s)`, 'voice')
      }
    }
    ChatStore.stopRecording()
    Taro.vibrateShort() // Haptic feedback
  }

  const handleImageSelect = async () => {
    try {
      const res = await Taro.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera']
      })
      
      if (res.tempFilePaths && res.tempFilePaths.length > 0) {
        ChatStore.setSelectedImage(res.tempFilePaths[0])
      }
    } catch (error) {
      console.log('Image selection cancelled or failed')
      // Simulate image selection for demo
      ChatStore.setSelectedImage('https://via.placeholder.com/300x200?text=Demo+Image')
    }
  }

  const handleKeyDown = (e: any) => {
    // Handle Enter key to send message (for H5 platform)
    if (e.detail.keyCode === 13 && !e.detail.shiftKey) {
      e.preventDefault?.()
      handleSend()
    }
  }

  return (
    <View className="input-area">
      {/* Selected Image Preview */}
      {ChatStore.selectedImage && (
        <View className="selected-image-preview">
          <Image 
            src={ChatStore.selectedImage} 
            className="preview-image"
            mode="aspectFit"
          />
          <Button 
            className="remove-image-btn"
            onClick={() => ChatStore.clearSelectedImage()}
          >
            ✕
          </Button>
        </View>
      )}

      {/* Voice Recording Indicator */}
      {ChatStore.isRecording && (
        <View className="recording-indicator">
          <View className="recording-animation">
            <View className="pulse"></View>
          </View>
          <View className="recording-text">
            Recording... {ChatStore.recordingDuration}s
          </View>
        </View>
      )}


          {/* Image Button */}
          <Button 
            className="input-btn image-btn"
            onClick={handleImageSelect}
          >
            📷
          </Button>

          {/* Text Input */}
          <View className="text-input-container">
            <Textarea
              ref={textareaRef}
              className="text-input"
              placeholder={placeholder}
              value={ChatStore.currentInput}
              onInput={handleInput}
              onLineChange={handleLineChange}
              onConfirm={handleKeyDown}
              autoHeight
              maxlength={1000}
              style={{ height: `${inputHeight}rpx` }}
              placeholderClass="input-placeholder"
            />
          </View>

          {/* Voice Button */}
          <Button 
            className={`input-btn voice-btn ${ChatStore.isRecording ? 'recording' : ''}`}
            onTouchStart={handleVoiceStart}
            onTouchEnd={handleVoiceEnd}
            onTouchCancel={handleVoiceEnd}
          >
            🎤
          </Button>

          {/* Send Button */}
          <Button 
            className={`send-btn ${(ChatStore.currentInput.trim() || ChatStore.selectedImage) ? 'active' : ''}`}
            onClick={handleSend}
            disabled={!ChatStore.currentInput.trim() && !ChatStore.selectedImage}
          >
            ➤
          </Button>

    </View>
  )
})

export default ChatInput