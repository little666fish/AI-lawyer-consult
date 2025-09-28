# WeChat Access Layer - VN Law BXT

此目录包含 VN Law BXT 平台的微信小程序前端和后端认证系统。

## 概述

WeChat Access Layer 提供：
- **微信小程序前端**：用于登录和查询输入的用户界面
- **认证后端**：微信 OAuth 集成与 JWT 令牌管理
- **安全会话管理**：加密会话数据和令牌刷新机制

## 目录结构

```
WeChat-Access/
├── frontend/                # 微信小程序前端
│   ├── pages/               # 小程序页面
│   │   ├── login/           # 登录页面
│   │   └── main/            # 主查询界面
│   ├── components/          # 可复用组件
│   ├── utils/               # 工具函数
│   │   ├── auth.js          # 认证服务
│   │   ├── api.js           # API 服务
│   │   └── storage.js       # 安全存储服务
│   ├── styles/              # CSS 样式
│   ├── app.js               # 应用入口点
│   └── app.json             # 应用配置
├── backend/                 # 后端服务
│   ├── auth/                # 认证服务
│   │   └── wechat_auth.py   # 微信 OAuth 实现
│   ├── api/                 # API 路由
│   │   └── auth_routes.py   # 认证端点
│   ├── models/              # 数据模型
│   └── middleware/          # 中间件组件
├── config/                  # 配置文件
└── docs/                    # 文档
```

## 主要功能

### 1. 微信小程序前端

**登录页面 (`/pages/login/`)：**
- 微信 OAuth 集成，使用 `wx.login()` 和 `wx.getUserInfo()`
- 专业的 UI 界面，包含应用品牌和用户权益
- 错误处理和重试机制
- 隐私政策和服务条款模态框

**主界面 (`/pages/main/`)：**
- 用户资料和订阅状态显示
- 多模态输入（文本、语音、图像）
- 法律类别快速操作
- 实时查询处理与加载状态
- 最近查询历史
- 全面的错误处理

**工具服务：**
- **认证服务**：完整的微信认证流程
- **API 服务**：具有重试逻辑和令牌管理的 HTTP 客户端
- **存储服务**：加密的本地数据存储

### 2. 后端认证系统

**微信 OAuth 集成：**
- 与微信 API 的代码交换 (`jscode2session`)
- 用户创建和资料管理
- 带过期时间的会话管理
- 推荐系统支持

**JWT 令牌管理：**
- 访问令牌（1小时过期）
- 刷新令牌（7天过期，支持轮换）
- 令牌验证和刷新端点
- 安全令牌存储

**安全功能：**
- 认证端点的速率限制
- 请求验证和清理
- 加密会话数据存储
- 全面的审计日志

## 认证流程

```mermaid
sequenceDiagram
    participant User
    participant MiniApp
    participant WeChat
    participant Backend
    participant Database

    User->>MiniApp: 打开应用并点击登录
    MiniApp->>WeChat: wx.login() - 获取代码
    WeChat-->>MiniApp: 返回临时代码
    MiniApp->>WeChat: wx.getUserInfo() - 获取资料
    WeChat-->>MiniApp: 返回用户信息
    MiniApp->>Backend: POST /auth/wechat-login
    Backend->>WeChat: 交换代码获取会话
    WeChat-->>Backend: 返回 openid 和 session_key
    Backend->>Database: 创建/更新用户
    Backend->>Database: 创建会话
    Backend-->>MiniApp: JWT 令牌 + 用户数据
    MiniApp->>MiniApp: 安全存储令牌
    User->>MiniApp: 开始使用应用
```

## API 端点

### 认证路由 (`/auth`)

| 方法 | 端点 | 描述 |
|--------|----------|-------------|
| POST | `/auth/wechat-login` | 微信 OAuth 登录 |
| POST | `/auth/refresh-token` | 刷新访问令牌 |
| GET | `/auth/validate-token` | 验证当前令牌 |
| POST | `/auth/logout` | 用户登出 |
| GET | `/auth/me` | 获取当前用户资料 |
| GET | `/auth/health` | 服务健康检查 |

### 请求/响应示例

**微信登录请求：**
```json
{
  "code": "0334dGfR1ZlK8w0Tl8fR1Lh8fR13",
  "userInfo": {
    "nickName": "用户昵称",
    "avatarUrl": "https://wx.qlogo.cn/...",
    "gender": 1,
    "country": "China",
    "province": "广东",
    "city": "深圳",
    "language": "zh_CN"
  },
  "deviceInfo": {
    "platform": "devtools",
    "system": "iOS 16.0",
    "version": "8.0.5",
    "brand": "iPhone",
    "model": "iPhone 14 Pro"
  },
  "referralCode": "wx_abc123def456"
}
```

**认证响应：**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "userInfo": {
      "userId": "uuid-123-456",
      "wechatId": "wx_abc123def456",
      "nickName": "用户昵称",
      "avatarUrl": "https://wx.qlogo.cn/...",
      "createdAt": "2025-09-16T10:30:00Z",
      "lastLoginAt": "2025-09-16T10:30:00Z"
    },
    "subscriptionInfo": {
      "tier": "free",
      "status": "active",
      "expiresAt": null,
      "autoRenew": false
    }
  }
}
```

## 配置

### 前端配置 (`app.json`)
- 页面路由和导航
- 标签栏配置
- 权限要求
- 微信支付插件集成

### 后端配置
- 微信应用凭证 (`WECHAT_APP_ID`, `WECHAT_APP_SECRET`)
- JWT 设置 (`JWT_SECRET_KEY`, 令牌过期时间)
- 数据库连接设置
- 敏感数据加密密钥

## 安全考虑

1. **令牌安全**：
   - 访问令牌在1小时后过期
   - 刷新令牌在7天后过期，支持轮换
   - 令牌使用微信安全存储 API 存储

2. **数据保护**：
   - 敏感会话数据使用 Fernet 加密
   - 认证端点的速率限制
   - 请求验证和清理

3. **微信集成**：
   - 仅使用官方微信 API 端点
   - 对微信服务问题进行适当的错误处理
   - 符合微信小程序指南

## 开发设置

### 前端开发
1. 安装微信开发者工具
2. 将 `frontend/` 目录导入为小程序项目
3. 在项目设置中配置 App ID
4. 在模拟器或设备上测试

### 后端开发
1. 设置微信凭证的环境变量
2. 安装 Python 依赖：`pip install -r requirements.txt`
3. 运行 FastAPI 服务器：`uvicorn main:app --reload`
4. 在 `http://localhost:8000/docs` 访问 API 文档

## 测试

### 前端测试
- 使用微信开发者工具模拟器
- 在各种设备尺寸和方向上测试
- 验证微信 API 权限和功能

### 后端测试
- 认证服务的单元测试
- API 端点的集成测试
- 并发认证请求的负载测试

## 部署

### 小程序部署
1. 通过开发者工具提交微信审核
2. 配置生产环境 API 端点
3. 设置分析和错误监控

### 后端部署
1. 部署到生产环境 (AWS/Azure/GCP)
2. 配置生产数据库连接
3. 设置监控和告警
4. 实施 HTTPS 的 SSL 证书

## 监控和分析

- **认证指标**：登录成功/失败率，令牌刷新模式
- **用户活动**：会话持续时间，功能使用情况，错误率
- **性能**：API 响应时间，数据库查询性能
- **安全**：失败的认证尝试，可疑活动

## 支持和维护

对于 WeChat Access Layer 相关问题：
1. 检查认证流程日志
2. 验证微信 API 服务状态
3. 审查速率限制和配额使用情况
4. 监控数据库连接健康状况

---

*此 WeChat Access Layer 为 VN Law BXT 平台的用户认证和会话管理提供了安全、可扩展的基础。*