# WeChat Access Layer Design Document
## VN Law BXT WeChat Mini-app Frontend & Authentication

---

## Overview

This document outlines the design and implementation of the WeChat access layer for the VN Law BXT platform, including user authentication, query input interface, and WeChat ecosystem integration.

---

## 1. Architecture Overview

### 1.1 WeChat Mini-app Architecture

```mermaid
graph TB
    subgraph "WeChat Ecosystem"
        WechatApp[WeChat App]
        WechatLogin[WeChat Login Service]
        WechatPay[WeChat Pay]
        WechatVoice[WeChat Voice API]
    end

    subgraph "VN Law BXT Mini-app"
        LoginPage[Login Page]
        MainPage[Main Query Page]
        ChatPage[Chat Interface]
        ProfilePage[User Profile]
        PaymentPage[Payment & Subscription]
    end

    subgraph "Backend Services"
        AuthService[Authentication Service]
        QueryService[Query Processing Service]
        UserService[User Management]
        BillingService[Billing Service]
    end

    WechatApp --> LoginPage
    LoginPage --> WechatLogin
    WechatLogin --> AuthService

    MainPage --> QueryService
    ChatPage --> QueryService
    ProfilePage --> UserService
    PaymentPage --> BillingService
    PaymentPage --> WechatPay
```

### 1.2 User Flow

```mermaid
sequenceDiagram
    participant User
    participant MiniApp
    participant WeChat
    participant Backend
    participant Orchestra

    User->>MiniApp: Opens VN Law BXT Mini-app
    MiniApp->>WeChat: wx.login() - Get temporary code
    WeChat-->>MiniApp: Returns temp code
    MiniApp->>Backend: Send temp code for authentication
    Backend->>WeChat: Exchange code for session_key & openid
    WeChat-->>Backend: Returns user session data
    Backend->>Backend: Generate JWT tokens
    Backend-->>MiniApp: Returns JWT + user info
    MiniApp->>MiniApp: Store tokens & show main interface
    User->>MiniApp: Inputs legal query
    MiniApp->>Backend: Send query with JWT
    Backend->>Orchestra: Process query
    Orchestra-->>Backend: Return response
    Backend-->>MiniApp: Return formatted response
    MiniApp->>User: Display legal advice
```

---

## 2. Authentication Flow Design

### 2.1 WeChat OAuth Integration

The authentication process follows WeChat's standard OAuth flow with JWT token management for session persistence.

#### Key Components:
- **WeChat Code Exchange**: Convert temporary code to user session
- **JWT Token Generation**: Create secure access/refresh token pairs
- **User Profile Sync**: Synchronize WeChat user data with backend
- **Session Management**: Handle token refresh and expiration

### 2.2 Security Considerations

- **Token Expiry**: Access tokens expire after 1 hour, refresh tokens after 7 days
- **Secure Storage**: Use WeChat's secure storage API for token persistence
- **Rate Limiting**: Implement per-user rate limits based on subscription tier
- **Data Privacy**: Comply with WeChat privacy policies and GDPR requirements

---

## 3. User Interface Design

### 3.1 Login Page
- Clean, professional design with VN Law BXT branding
- WeChat login button with proper authorization flow
- Privacy policy and terms of service links
- Loading states and error handling

### 3.2 Main Query Interface
- Prominent text input field with placeholder guidance
- Voice input button with recording states
- Image upload for document attachments
- Quick action buttons for common legal categories
- Chat history access
- User profile and subscription status

### 3.3 Chat Interface
- Real-time chat-like interaction
- Message status indicators (sending, sent, delivered)
- Legal disclaimer notices
- Copy/share functionality for responses
- Lawyer referral call-to-action when appropriate

---

## 4. Technical Specifications

### 4.1 WeChat Mini-app Configuration
- **Framework**: WeChat Mini-app SDK 3.0+
- **Language**: JavaScript/TypeScript
- **UI Framework**: WeUI components
- **State Management**: WeChat's built-in state management
- **Network**: wx.request with JWT authentication

### 4.2 Supported Features
- Text input with rich text support
- Voice recording and transcription
- Image upload and processing
- WeChat Pay integration
- Push notifications
- Offline capability with local storage

---

## 5. Implementation Details

The following sections contain the actual implementation code for the WeChat access layer.