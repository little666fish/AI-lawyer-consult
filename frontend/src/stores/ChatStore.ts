import { observable, action, computed, makeObservable } from 'mobx'

export interface Message {
  id: string
  content: string
  type: 'user' | 'ai'
  timestamp: number
  isTyping?: boolean
  imageUrl?: string
  voiceUrl?: string
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  lastMessageTime: number
  isActive: boolean
}

export interface User {
  id: string
  name: string
  avatar: string
  subscriptionType: 'free' | 'pro'
}

class ChatStore {
  // Observable state
  conversations: Conversation[] = []
  activeConversationId: string | null = null
  sidebarVisible: boolean = false
  isTyping: boolean = false
  currentInput: string = ''
  user: User = {
    id: '1',
    name: 'John Doe',
    avatar: '',
    subscriptionType: 'free'
  }
  
  // Voice recording state
  isRecording: boolean = false
  recordingDuration: number = 0
  
  // Image selection state
  selectedImage: string | null = null

  constructor() {
    makeObservable(this, {
      conversations: observable,
      activeConversationId: observable,
      sidebarVisible: observable,
      isTyping: observable,
      currentInput: observable,
      user: observable,
      isRecording: observable,
      recordingDuration: observable,
      selectedImage: observable,
      
      // Actions
      addConversation: action,
      setActiveConversation: action,
      addMessage: action,
      toggleSidebar: action,
      setTyping: action,
      setCurrentInput: action,
      startRecording: action,
      stopRecording: action,
      setSelectedImage: action,
      clearSelectedImage: action,
      updateUser: action,
      
      // Computed
      activeConversation: computed,
      sortedConversations: computed,
      hasConversations: computed
    })
    
    // Initialize with mock data
    this.initializeMockData()
  }

  // Computed values
  get activeConversation(): Conversation | null {
    return this.conversations.find(conv => conv.id === this.activeConversationId) || null
  }

  get sortedConversations(): Conversation[] {
    return this.conversations.slice().sort((a, b) => b.lastMessageTime - a.lastMessageTime)
  }

  get hasConversations(): boolean {
    return this.conversations.length > 0
  }

  // Actions
  addConversation = (title: string = 'New Chat'): string => {
    const newConversation: Conversation = {
      id: Date.now().toString(),
      title,
      messages: [],
      lastMessageTime: Date.now(),
      isActive: false
    }
    
    this.conversations.push(newConversation)
    this.setActiveConversation(newConversation.id)
    return newConversation.id
  }

  setActiveConversation = (conversationId: string) => {
    // Deactivate all conversations
    this.conversations.forEach(conv => conv.isActive = false)
    
    // Activate the selected conversation
    const conversation = this.conversations.find(conv => conv.id === conversationId)
    if (conversation) {
      conversation.isActive = true
      this.activeConversationId = conversationId
    }
  }

  addMessage = (content: string, type: 'user' | 'ai', options?: { imageUrl?: string, voiceUrl?: string }) => {
    if (!this.activeConversationId) {
      this.addConversation()
    }

    const conversation = this.activeConversation
    if (!conversation) return

    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      type,
      timestamp: Date.now(),
      ...options
    }

    conversation.messages.push(newMessage)
    conversation.lastMessageTime = Date.now()

    // Update conversation title if it's the first message
    if (conversation.messages.length === 1 && type === 'user') {
      conversation.title = content.slice(0, 30) + (content.length > 30 ? '...' : '')
    }

    // Simulate AI typing response for user messages
    if (type === 'user') {
      this.simulateAIResponse()
    }
  }

  simulateAIResponse = () => {
    this.setTyping(true)
    
    // Simulate typing delay
    setTimeout(() => {
      const responses = [
        "I understand your question. Let me help you with that.",
        "That's an interesting point. Here's what I think...",
        "Based on the information provided, I can suggest the following...",
        "Let me analyze this for you and provide a comprehensive answer.",
        "I see what you're asking about. Here's my response..."
      ]
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)]
      this.addMessage(randomResponse, 'ai')
      this.setTyping(false)
    }, 1500 + Math.random() * 1000) // Random delay between 1.5-2.5 seconds
  }

  toggleSidebar = () => {
    this.sidebarVisible = !this.sidebarVisible
  }

  setTyping = (isTyping: boolean) => {
    this.isTyping = isTyping
  }

  setCurrentInput = (input: string) => {
    this.currentInput = input
  }

  startRecording = () => {
    this.isRecording = true
    this.recordingDuration = 0
    
    // Simulate recording duration counter
    const interval = setInterval(() => {
      if (this.isRecording) {
        this.recordingDuration += 1
      } else {
        clearInterval(interval)
      }
    }, 1000)
  }

  stopRecording = () => {
    this.isRecording = false
    
    // Simulate sending voice message
    if (this.recordingDuration > 0) {
      this.addMessage(`Voice message (${this.recordingDuration}s)`, 'user', { 
        voiceUrl: 'mock-voice-url' 
      })
    }
    
    this.recordingDuration = 0
  }

  setSelectedImage = (imageUrl: string) => {
    this.selectedImage = imageUrl
  }

  clearSelectedImage = () => {
    this.selectedImage = null
  }

  updateUser = (updates: Partial<User>) => {
    Object.assign(this.user, updates)
  }

  // Initialize with mock conversations
  initializeMockData = () => {
    const mockConversations: Conversation[] = [
      {
        id: '1',
        title: 'Legal Consultation About Contract',
        messages: [
          {
            id: '1',
            content: 'I need help reviewing a contract for my business.',
            type: 'user',
            timestamp: Date.now() - 3600000
          },
          {
            id: '2',
            content: 'I\'d be happy to help you review your contract. Please share the specific clauses you\'re concerned about.',
            type: 'ai',
            timestamp: Date.now() - 3500000
          }
        ],
        lastMessageTime: Date.now() - 3500000,
        isActive: false
      },
      {
        id: '2',
        title: 'Employment Law Question',
        messages: [
          {
            id: '3',
            content: 'What are my rights regarding overtime pay?',
            type: 'user',
            timestamp: Date.now() - 7200000
          },
          {
            id: '4',
            content: 'Overtime pay rights vary by jurisdiction. In most cases, employees are entitled to 1.5x their regular hourly rate for hours worked over 40 per week.',
            type: 'ai',
            timestamp: Date.now() - 7100000
          }
        ],
        lastMessageTime: Date.now() - 7100000,
        isActive: false
      },
      {
        id: '3',
        title: 'Property Rights Inquiry',
        messages: [
          {
            id: '5',
            content: 'Can you explain property boundary disputes?',
            type: 'user',
            timestamp: Date.now() - 10800000
          }
        ],
        lastMessageTime: Date.now() - 10800000,
        isActive: false
      }
    ]

    this.conversations = mockConversations
    this.setActiveConversation('1')
  }
}

export default new ChatStore()