# 技术设计: 活动预约报名与社群互动平台

## 1. 架构概述

基于Vue3 + TypeScript + Pinia构建的现代化前端应用，采用模块化架构设计，与后端Spring Boot 3 + Kotlin API深度集成。系统采用单页面应用(SPA)架构，通过Vue Router管理路由，Pinia进行状态管理，实现高效的数据流和组件通信。

```mermaid
graph TB
    A[用户界面层] --> B[业务逻辑层]
    B --> C[数据访问层]
    C --> D[后端API]
    
    A --> E[组件库 Naive UI]
    A --> F[样式框架 Tailwind CSS]
    
    B --> G[状态管理 Pinia]
    B --> H[路由管理 Vue Router]
    
    C --> I[HTTP客户端 Axios]
    C --> J[WebSocket客户端]
    
    subgraph "核心模块"
        K[认证模块]
        L[活动模块]
        M[社交模块]
        N[支付模块]
        O[聊天模块]
    end
    
    B --> K
    B --> L
    B --> M
    B --> N
    B --> O
```

## 2. 数据模型/接口设计

### 数据库模型（前端状态结构）
* **用户状态**: 
```typescript
interface UserState {
  user: User | null
  token: string
  refreshToken: string
  preferences: UserPreferences
}
```

* **活动状态**:
```typescript
interface ActivityState {
  activities: Activity[]
  currentActivity: Activity | null
  recommendations: {
    social: Activity[]
    trending: Activity[]
    personalized: Activity[]
  }
}
```

* **社交状态**:
```typescript
interface SocialState {
  followers: User[]
  following: User[]
  friends: User[]
  friendRequests: FriendRequest[]
}
```

### API端点设计（基于后端接口）

* **认证相关**:
  * `POST /v1/users/login` - 用户登录
  * `POST /v1/users/register` - 用户注册
  * `POST /v1/users/refresh` - Token刷新
  * `GET /v1/users/me` - 获取当前用户信息

* **活动管理**:
  * `GET /v1/activities` - 获取活动列表（分页+筛选）
  * `POST /v1/activities/create` - 创建活动
  * `GET /v1/activities/{id}` - 获取活动详情
  * `POST /v1/activities/{id}/join` - 加入活动
  * `POST /v1/activities/{id}/leave` - 退出活动

* **社交关系**:
  * `POST /v1/follows/follow` - 关注用户
  * `DELETE /v1/follows/{targetUserId}` - 取消关注
  * `POST /v1/friends/apply` - 申请好友
  * `POST /v1/friends/apply/handle` - 处理好友申请
  * `GET /v1/friends` - 获取好友列表

* **聊天消息**:
  * `POST /v1/messages/send` - 发送消息
  * `GET /v1/messages/group/{groupId}` - 获取群组消息
  * `POST /v1/messages/read` - 标记消息已读

* **支付订单**:
  * `POST /v1/orders/create` - 创建订单
  * `GET /v1/orders/{id}` - 获取订单详情
  * `POST /v1/orders/{id}/cancel` - 取消订单
  * `POST /v1/payments/create` - 创建支付

## 3. 关键组件与测试策略

### 核心组件分解

* **前端模块**:
  - `AuthModule` - 认证相关组件（登录、注册、忘记密码）
  - `ActivityModule` - 活动管理组件（列表、详情、创建、编辑）
  - `SocialModule` - 社交功能组件（关注、好友、聊天）
  - `PaymentModule` - 支付流程组件（订单、支付、退款）
  - `GroupModule` - 群组管理组件（群聊、成员管理）
  - `RecommendationModule` - 推荐系统组件（首页推荐、个性化推荐）

* **通用组件**:
  - `LayoutComponents` - 布局组件（头部、导航、底部）
  - `UIComponents` - 基础UI组件（按钮、输入框、卡片、模态框）
  - `FormComponents` - 表单组件（验证表单、多步骤表单）
  - `NotificationComponents` - 通知组件（Toast、消息提醒）

### 测试策略

* **单元测试重点**:
  - 组件渲染和交互测试（Vitest + Vue Test Utils）
  - 状态管理逻辑测试（Pinia store测试）
  - 工具函数和组合式函数测试
  - 表单验证逻辑测试

* **集成测试重点**:
  - 页面路由和导航测试
  - API调用和数据处理测试
  - 用户交互流程测试（登录→浏览→报名→支付）
  - 社交功能流程测试（关注→聊天→群组互动）

* **E2E测试重点**:
  - 完整用户注册登录流程
  - 活动创建和报名流程
  - 支付流程测试
  - 社交互动流程测试

## 4. 技术实现细节

### 状态管理设计
采用Pinia进行模块化状态管理，每个功能模块对应一个store：
- `useAuthStore` - 认证状态管理
- `useActivityStore` - 活动状态管理  
- `useSocialStore` - 社交状态管理
- `useChatStore` - 聊天状态管理
- `usePaymentStore` - 支付状态管理

### API服务层设计
创建统一的API服务层，包含：
- `apiClient` - 配置axios实例，处理请求拦截和响应拦截
- `authService` - 认证相关API调用
- `activityService` - 活动相关API调用
- `socialService` - 社交相关API调用
- `paymentService` - 支付相关API调用

### 实时通信设计
使用WebSocket实现实时聊天功能：
- 建立稳定的WebSocket连接
- 实现消息重发机制
- 处理连接断开和重连
- 支持多种消息类型（文本、图片、活动分享）

### 性能优化策略
- 组件懒加载和路由懒加载
- 数据缓存策略（Vue Query集成）
- 图片懒加载和WebP格式支持
- 代码分割和Tree Shaking