# 活动社区平台 API 接口文档

基于Spring Boot 3 + Kotlin开发的活动社区系统RESTful API文档

## 基本信息

- **版本**: v1.0.0
- **基础URL**: `http://localhost:8080/api`
- **生产环境**: `https://api.community.com`
- **认证方式**: Bearer Token

## 功能模块

### 用户认证

#### 用户登录
- **路径**: `POST /v1/users/login`
- **描述**: 用户登录接口，支持用户名/手机号/邮箱登录
- **请求体**:
```json
{
  "username": "string",
  "password": "string"
}
```
- **响应** (成功):
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "string",
    "username": "string",
    "nickname": "string",
    "avatar": "string",
    "email": "string",
    "phone": "string",
    "token": "string",
    "refreshToken": "string",
    "expiresIn": 3600
  }
}
```
- **响应** (失败):
```json
{
  "code": 400,
  "message": "用户名或密码错误",
  "data": null
}
```

#### 用户注册
- **路径**: `POST /v1/users/register`
- **描述**: 用户注册接口
- **请求体**:
```json
{
  "username": "string",
  "password": "string",
  "nickname": "string",
  "email": "string",
  "phone": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "id": "string",
    "username": "string",
    "nickname": "string"
  }
}
```

#### Token刷新
- **路径**: `POST /v1/users/refresh`
- **描述**: 刷新访问令牌
- **请求体**:
```json
{
  "refreshToken": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "token": "string",
    "refreshToken": "string",
    "expiresIn": 3600
  }
}
```

#### 获取当前用户信息
- **路径**: `GET /v1/users/me`
- **描述**: 获取当前登录用户信息
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "string",
    "username": "string",
    "nickname": "string",
    "avatar": "string",
    "email": "string",
    "phone": "string",
    "createdAt": "2024-01-01T00:00:00Z",
    "lastLoginAt": "2024-01-01T00:00:00Z"
  }
}
```

### 活动管理

#### 获取活动列表
- **路径**: `GET /v1/activities`
- **描述**: 获取活动分页列表
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 20)
  - `category`: 活动分类
  - `status`: 活动状态
  - `keyword`: 搜索关键词
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "string",
        "title": "string",
        "description": "string",
        "category": "string",
        "startTime": "2024-01-01T00:00:00Z",
        "endTime": "2024-01-01T00:00:00Z",
        "location": "string",
        "price": 0,
        "maxParticipants": 100,
        "currentParticipants": 50,
        "status": "published",
        "organizer": {
          "id": "string",
          "nickname": "string",
          "avatar": "string"
        },
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 100,
    "page": 1,
    "size": 20,
    "totalPages": 5
  }
}
```

#### 创建活动
- **路径**: `POST /v1/activities/create`
- **描述**: 创建新活动
- **请求体**:
```json
{
  "title": "string",
  "description": "string",
  "category": "string",
  "startTime": "2024-01-01T00:00:极00Z",
  "endTime": "2024-01-01T00:00:00Z",
  "location": "string",
  "price": 0,
  "maxParticipants": 100,
  "tickets": [
    {
      "name": "string",
      "price": 0,
      "stock": 100,
      "description": "string"
    }
  ]
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "活动创建成功",
  "data": {
    "id": "string",
    "title": "string",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 获取活动详情
- **路径**: `GET /v1/activities/{id}`
- **描述**: 获取活动详细信息
- **路径参数**:
  - `id`: 活动ID
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "string",
    "title": "string",
    "description": "string",
    "category": "string",
    "startTime": "2024-01-01T00:00:00Z",
    "endTime": "2024-01-01T00:00:00Z",
    "location": "string",
    "price": 0,
    "maxParticipants": 100,
    "currentParticipants": 50,
    "status": "published",
    "organizer": {
      "id": "string",
      "nickname": "string",
      "avatar": "string"
    },
    "tickets": [
      {
        "id": "string",
        "name": "string",
        "price": 0,
        "stock": 50,
        "sold": 50,
        "description": "string"
      }
    ],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 取消活动
- **路径**: `POST /v1/activities/{id}/cancel`
- **描述**: 取消指定活动
- **路径参数**:
  - `id`: 活动ID
- **响应**:
```json
{
  "code": 200,
  "message": "活动已取消",
  "data": null
}
```

#### 加入活动
- **路径**: `POST /v1/activities/{id}/join`
- **描述**: 用户加入活动
- **路径参数**:
  - `id`: 活动ID
- **请求体**:
```json
{
  "ticketId": "string",
  "quantity": 1
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "报名成功",
  "data": {
    "orderId": "string",
    "activityId": "string",
    "ticketId": "string",
    "quantity": 1,
    "totalAmount": 0
  }
}
```

#### 退出活动
- **路径**: `POST /v1/activities/{id}/leave`
- **描述**: 用户退出活动
- **路径参数**:
  - `id`: 活动ID
- **响应**:
```json
{
  "code": 200,
  "message": "已退出活动",
  "data": null
}
```

### 票型管理
- `POST /v1/activity-tickets/create` - 创建票型
- `GET /v1/activity-tickets/{ticketId}` - 获取票型详情
- `PUT /v1/activity-tickets/{ticketId}/status` - 更新票型状态
- `POST /v1/activity-tickets/{ticketId}/reduce-stock` - 减少库存
- `POST /v1/activity极-tickets/{ticketId}/restore-stock` - 恢复库存

### 报名管理
- `POST /v1/activity-enrolls/create` - 创建报名
- `GET /v1/activity-enrolls/{enrollId}` - 获取报名详情
- `POST /v1/activity-enrolls/{enrollId}/cancel` - 取消报名
- `POST /v1/activity-enrolls/{enrollId}/review` - 审核报名

### 订单管理

#### 创建订单
- **路径**: `POST /v1/orders/create`
- **描述**: 创建新订单
- **请求体**:
```json
{
  "activityId": "string",
  "ticketId": "string",
  "quantity": 1,
  "contactInfo": {
    "name": "string",
    "phone": "string",
    "email": "string"
  }
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "订单创建成功",
  "极data": {
    "id": "string",
    "orderNo": "string",
    "activityId": "string",
    "ticketId": "string",
    "quantity": 1,
    "totalAmount": 0,
    "status": "pending_payment",
    "createdAt": "2024-01-01T00:00:00Z",
    "expireAt": "2024-01-01T00:15:00Z"
  }
}
```

#### 获取订单详情
- **极路径**: `GET /v1/orders/{id}`
- **描述**: 获取订单详细信息
- **路径参数**:
  - `id`: 订单ID
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "string",
    "orderNo": "string",
    "activityId": "string",
    "ticketId": "string",
    "quantity": 1,
    "unitPrice": 0,
    "totalAmount": 0,
    "status": "paid",
    "contactInfo": {
      "name": "string",
      "phone": "string",
      "email": "string"
    },
    "createdAt": "2024-01-01T00:00:00Z",
    "paidAt": "2024-01-01T00:05:00Z"
  }
}
```

#### 取消订单
- **路径**: `POST /v1/orders/{id}/cancel`
- **描述**: 取消订单
- **路径参数**:
  - `id`: 订单ID
- **响应**:
```json
{
  "code": 200,
  "message": "订单已取消",
  "data": null
}
```

#### 获取订单列表
- **路径**: `GET /v1/orders`
- **描述**: 获取订单分页列表
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 20)
  - `status`: 订单状态
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "string",
        "orderNo": "string",
        "activityTitle": "string",
        "ticketName": "string",
        "quantity": 1,
        "totalAmount": 0,
        "status": "paid",
        "createdAt": "2024-01-极01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "size": 20,
    "totalPages": 3
  }
}
```

### 支付管理

#### 创建支付
- **路径**: `POST /v1/payments/create`
- **描述**: 创建支付记录
- **请求体**:
```json
{
  "orderId": "string",
  "paymentMethod": "wechat",
  "amount": 0
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "paymentId": "string",
    "paymentNo": "string",
    "orderId": "string",
    "amount": 0,
    "status": "pending",
    "paymentData": {
      "appId": "string",
      "timeStamp": "string",
      "nonceStr": "string",
      "package": "string",
      "signType": "MD5",
      "paySign": "string"
    }
  }
}
```

#### 获取支付详情
- **路径**: `GET /v1/payments/{id}`
- **描述**: 获取支付详细信息
- **路径参数**:
  - `id`: 支付ID
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "string",
    "paymentNo": "string",
    "orderId": "string",
    "amount": 0,
    "status": "paid",
    "paymentMethod": "wechat",
    "paidAt": "2024-01-01T00:05:00Z",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 支付退款
- **路径**: `POST /v1/payments/{id}/refund`
- **描述**: 支付退款
- **路径参数**:
  - `id`: 支付ID
- **请求体**:
```json
{
  "refundAmount": 0,
  "refundReason": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "退款申请已提交",
  "data": {
    "refundId": "string",
    "refundNo": "string",
    "status": "processing"
  }
}
```

### 第三方支付

#### 创建第三方支付
- **路径**: `POST /v1/third-party-payment/create`
- **描述**: 创建第三方支付
- **请求体**:
```json
{
  "orderId": "string",
  "paymentMethod": "wechat",
  "amount": 0,
  "subject": "string",
  "body": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "paymentId": "string",
    "paymentNo": "string",
    "paymentData": {}
  }
}
```

#### 查询支付状态
- **路径**: `GET /v1/third-party-payment/status`
- **描述**: 查询第三方支付状态
- **查询参数**:
  - `paymentNo`: 支付号
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "paymentNo": "string",
    "status": "paid",
    "amount": 0,
    "paidAt": "2024-01-01T00:05:00Z"
  }
}
```

### 消息管理

#### 发送消息
- **路径**: `POST /v1/messages/send`
- **描述**: 发送消息到个人或群组
- **请求体**:
```json
{
  "receiverType": "user",
  "receiverId": "string",
  "content": "string",
  "contentType": "text",
  "extraData": {}
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "消息发送成功",
极  "data": {
    "id": "string",
    "senderId极": "string",
    "receiverId": "string",
    "content": "string",
    "contentType": "text",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 撤回消息
- **路径**: `POST /v1/messages/{messageId}/withdraw`
- **描述**: 撤回已发送的消息
- **路径参数**:
  - `messageId`: 消息ID
- **响应**:
```json
{
  "code": 200,
  "message": "消息已撤回",
  "data": null
}
```

#### 收藏消息
- **路径**: `POST /v1/messages/{messageId}/favorite`
- **描述**: 收藏消息
- **路径参数**:
  - `messageId`: 消息ID
- **响应**:
```json
{
  "code": 200,
  "message": "消息已收藏",
  "data": null
}
```

#### 标记消息已读
- **路径**: `极POST /v1/messages/read`
- **描述**: 标记消息为已读状态
- **请求体**:
```json
{
  "messageIds": ["string"],
  "conversationId": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "消息已标记为已读",
  "data": null
}
```

#### 获取群组消息
- **路径**: `GET /v1/messages/group/{groupId}`
- **描述**: 获取群组消息历史
- **极路径参数**:
  - `groupId`: 群组ID
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 50)
  - `before`: 在此时间之前的消息
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "id": "string",
        "senderId": "string",
        "groupId": "string",
        "content": "string",
        "contentType": "text",
        "created极At": "2024-01-极01T00:00:00Z",
        "sender": {
          "id": "string",
          "nickname": "string",
          "avatar": "string"
        }
      }
    ],
    "total": 100,
极    "page": 1,
    "size": 50
  }
}
```

### 群组管理

#### 创建群组
- **路径**: `POST /v1/groups/create`
- **描述**: 创建新群组
- **请求体**:
```json
{
  "name": "string",
  "description": "string",
  "avatar": "string",
  "maxMembers": 500,
  "isPublic": true
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "群组创建成功",
  "data": {
    "id": "string",
    "name": "string",
    "description": "string",
    "avatar": "string",
    "ownerId": "string",
    "createdAt": "2024-01-01T00极:00:00Z"
  }
}
```

#### 获取群组详情
- **路径**: `GET /v1/groups/{groupId}`
- **描述**: 获取群组详细信息
- **路径参数**:
  - `groupId`: 群组ID极
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data极": {
    "id": "string",
    "name": "string",
    "description": "string",
    "avatar": "string",
    "ownerId": "string",
    "memberCount": 50,
    "maxMembers": 500,
    "isPublic": true,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 加入群组
- **路径**: `POST /v1/groups/join`
- **描述**: 加入群组
- **请求体**:
```json
{
  "groupId": "string",
  "inviteCode": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "成功加入群组",
  "data": null
}
```

#### 退出群组
- **路径**: `POST /v1/groups/{groupId}/leave`
- **描述**: 退出群组
- **路径参数**:
  - `groupId`: 群组ID
- **响应**:
```json
{
  "code": 200,
  "message": "已退出群极组",
  "data": null
}
```

#### 获取群组成员
- **路径**: `GET /极v1/groups/{groupId}/members`
- **描述**: 获取群组成员列表
- **路径参数**:
  - `groupId`: 群组ID
- **查询参数**:
  - `极page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 100)
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "userId": "string",
        "nickname": "string",
        "avatar": "string",
        "role": "member",
        "joinedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "size": 100
  }
}
```

### 好友管理

#### 申请好友
- **路径**: `POST /v1/friends/apply`
- **描述**: 申请添加好友
- **请求体**:
```json
{
  "targetUserId": "string",
  "remark": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "好友申请已发送",
  "data": {
    "applyId": "string",
    "status": "pending"
  }
}
```

#### 处理好友申请
- **路径**: `POST /v1/friends/apply/handle`
- **描述**: 处理好友申请
- **请求体**:
```json
{
  "applyId": "string",
  "action": "accept",
  "remark": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "好友申请已处理",
  "data": null
}
```

#### 获取好友列表
- **路径**: `GET /v1/friends`
- **描述**: 获取好友列表
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 100)
- **响应**:
```json
{
  "code": 200,
极  "message": "success",
  "data": {
    "items": [
      {
        "userId": "string",
        "nickname": "string",
        "avatar": "string",
        "remark": "string",
        "becomeFriendAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "size": 100
  }
}
```

#### 搜索好友
- **路径**: `GET /v1/friends/search`
- **描述**: 搜索好友
- **查询参数**:
  - `keyword`: 搜索关键词
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 20)
- **响应**:
```json
{
  "code极": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "userId": "string",
        "nickname": "string",
        "avatar": "string",
        "remark": "string"
      }
    ],
    "total": 10,
    "page": 1,
    "size": 20
  }
}
```

### 用户关注

#### 关注用户
- **路径**: `POST /v1/follows/follow`
- **描述**: 关注用户
- **请求体**:
```json
{
  "targetUserId": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "关注成功",
  "data": null
}
```

#### 取消关注
- **路径**: `DELETE /v1/follows/{targetUserId}`
- **描述**: 取消关注用户
- **路径参数**:
  - `targetUserId`: 目标用户ID
- **响应**:
```json
{
  "code": 200,
  "message": "已取消关注",
  "data": null极
}
```

#### 获取关注者
- **路径**: `GET /v1极/follows/followers`
- **描述**: 获取关注我的用户列表
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 100)
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "userId": "string",
        "nickname": "极string",
        "avatar": "string",
        "followedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "size": 100
  }
}
```

#### 获取关注列表
- **路径**: `GET /v1/follows/following`
- **描述**: 获取我关注的用户列表
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 100)
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "userId": "string",
        "nickname": "string",
        "avatar": "string",
        "followedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "size": 极100
  }
}
```

### 活动回顾

#### 创建回顾
- **路径**: `POST /v1/activity-reviews/create`
- **描述**: 创建活动回顾
- **请求体**:
```json
{
  "activityId": "string",
  "rating": 5,
  "content": "string",
  "images": ["string"]
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "回顾创建成功",
  "data": {
    "id": "string",
    "activityId": "string",
    "rating": 5,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 获取回顾详情
- **路径**: `GET /v1/activity-reviews/{reviewId}`
- **描述**: 获取回顾详细信息
- **路径参数**:
  - `reviewId`: 回顾ID
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "string",
    "activityId": "string",
    "userId": "string",
    "rating": 5,
    "content": "string",
    "images": ["string"],
    "likeCount": 10,
    "commentCount": 5,
    "createdAt": "2024-01-01T00:00:00Z",
    "user": {
      "nickname": "string",
      "avatar": "string"
    }
  }
}
```

#### 搜索回顾
- **路径**: `GET /v1/activity-reviews/search`
- **描述**: 搜索活动回顾
- **查询参数**:
  - `keyword`: 搜索关键词
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 20)
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "极data": {
    "items": [
      {
        "id": "string",
        "activityId": "string",
        "activityTitle": "string",
        "userId": "string",
        "rating": 5,
        "content": "string",
        "likeCount": 10,
        "commentCount": 5,
        "createdAt": "2024-01-01T00:00极:00Z",
        "user": {
          "nickname": "string",
          "avatar": "string"
        }
      }
    ],
    "total": 100,
    "page": 1,
    "size": 20
  }
}
```

### 首页推荐

#### 社交圈活动推荐
- **路径**: `GET /v1/home/social-activities`
- **描述**: 获取社交圈好友参与的活动推荐
- **查询参数**:
  - `limit`: 返回数量 (默认: 10)
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "startTime": "2024-01-01T00:00:00Z",
      "location": "string",
      "price": 0,
      "currentParticipants": 50,
      "friendParticipants": 5,
      "organizer": {
        "nickname": "string",
        "avatar": "string"
      }
    }
  ]
}
```

#### 个性化推荐
- **路径**: `GET /v1/home/recommendations`
- **描述**: 获取个性化活动推荐
- **查询参数**:
  - `limit`: 返回数量 (默认: 10)
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "category": "string",
      "startTime": "2024-01-01T00:00:00Z",
      "location": "string",
      "price": 0,
      "currentParticipants": 50,
      "matchScore": 0.85,
      "organizer": {
        "nickname": "string",
        "avatar": "string"
      }
    }
  ]
}
```

#### 热门活动
- **路径**: `GET /极v1/home/popular-activities`
- **描述**: 获取热门活动列表
- **查询参数**:
  - `limit`: 返回数量 (默认: 10)
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "startTime": "2024-01-01T00:00:00极Z",
      "location": "极string",
      "price": 0,
      "currentParticipants": 100,
      "popularityScore": 95,
      "organizer": {
        "nickname": "string",
        "avatar": "string"
      }
    }
  ]
}
```

#### 活动分类
- **路径**: `GET /v1/home/categories`
- **描述**: 获取活动分类列表
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "id": "string",
      "name": "string",
      "icon": "string",
      "activityCount": 100,
      "description": "string"
    }
  ]
}
```

### 文件存储

#### 文件上传
- **路径**: `POST /v1/storage/upload`
- **描述**: 上传文件
- **请求体**: FormData格式
  - `file`: 文件内容
  - `folder`: 存储文件夹 (可选)
- **响应**:
```json
{
  "code": 200,
  "message": "文件上传成功",
  "data": {
    "fileId": "string",
    "filename": "string",
    "url": "string",
    "size": 1024,
    "mimeType": "image/jpeg",
    "uploadedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 批量上传
- **路径**: `POST /v1/storage/batch-upload`
- **描述**: 批量上传文件
- **请求体**: FormData格式 (多个file字段)
- **响应**:
```json
{
  "code": 200,
  "message": "文件批量上传成功",
  "data": [
    {
      "fileId": "string",
      "filename": "string",
      "url": "string",
      "size": 1024,
      "mimeType": "image/jpeg"
    }
  ]
}
```

#### 获取文件列表
- **路径**: `GET /v1/storage/files`
- **描述**: 获取用户文件列表
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 20)
  - `folder`: 文件夹路径
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "fileId": "string",
        "filename": "string",
        "url": "string",
        "size": 1024,
        "mimeType": "image/jpeg",
        "folder": "string",
        "uploadedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "size": 20
  }
}
```

#### 获取文件详情
- **极路径**: `GET /v1/storage/files/{fileId}`
- **描述**: 获取文件详细信息
- **路径参数**:
  - `fileId`: 文件ID
- **响应**:
```json
{
  "极code": 200,
  "message": "success",
  "data": {
    "fileId": "string",
    "filename": "string",
    "url": "string",
    "size": 1024,
    "mimeType": "image/jpeg",
    "folder": "string",
    "uploadedAt": "202极4-01-01T00:00:00Z",
    "metadata": {}
  }
}
```

### 分享链接

#### 创建分享链接
- **路径**: `POST /v1/share-links/create`
- **描述**: 创建资源分享链接
- **请求体**:
```json
{
  "resourceType": "activity",
  "resourceId": "string",
  "expireHours": 24,
  "password": "string",
  "maxAccessCount": 100
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "分享链接创建成功",
  "data": {
    "shareToken": "string",
    "shareUrl": "string",
    "expireAt": "2024-01-02T00:00:00Z",
    "password": "string"
  }
}
```

#### 获取分享详情
- **路径**: `GET /v1/share-links/{shareToken}`
- **描述**: 获取分享链接详细信息
- **路径参数**:
  - `shareToken`: 分享令牌
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "shareToken": "string",
    "resourceType": "activity",
    "resourceId": "string",
    "resourceData": {},
    "expireAt": "2024-01-02T00:00:00Z",
    "accessCount": 10,
    "maxAccessCount": 100,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 访问分享链接
- **路径**: `POST /v1/share-links/{shareToken}/access`
- **描述**: 访问分享链接
- **路径参数**:
  - `shareToken`: 分享令牌
- **请求体**:
```json
{
  "password": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "访问成功",
  "data": {
    "resourceType": "activity",
    "resourceId": "string",
    "resourceData": {}
  }
}
```

#### 获取我的分享
- **路径**: `GET /v1/share-links/my`
- **描述**: 获取用户创建的分享链接
- **查询参数**:
  - `page`: 页码 (默认: 1)
  - `size`: 每页大小 (默认: 20)
- **响应**:
极```json
{
  "code": 200,
  "message": "success",
  "data": {
    "items": [
      {
        "shareToken": "string",
        "resourceType": "activity",
        "resourceId": "string",
        "expireAt": "2024-01-02T00:00:00Z",
        "accessCount": 10,
        "createdAt": "2024-01-01T极00:00:00Z"
      }
    ],
    "total": 20,
    "page": 1,
    "size": 20
  }
}
```

### 分享统计

#### 创建分享统计
- **路径**: `POST /v1/share-statistics/create`
- **描述**: 创建分享统计记录
- **请求体**:
```json
{
  "shareToken": "string",
  "platform": "wechat",
  "userAgent": "string",
  "ipAddress": "string"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "统计记录创建成功",
  "data": {
    "statId": "string",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 记录分享点击
- **路径**: `POST /v1/share-statistics/click`
- **描述**: 记录分享点击
- **请求体**:
```json
{
  "shareToken": "string",
  "platform": "wechat"
}
```
- **响应**:
```json
{
  "code": 200,
  "message": "点击记录成功",
  "data": null
}
```

#### 用户分享统计
- **路径**: `GET /v1/share-statistics/user/{userId}`
- **描述**: 获取用户分享统计数据
- **路径参数**:
  - `userId`: 用户ID
- **查询参数**:
  - `startTime`: 开始时间
  - `endTime`: 结束时间
- **响应**:
```json
{
  "code": 200,
  "message": "success",
  "data": {
    "totalShares": 100,
    "totalClicks": 500,
    "platformStats": {
      "wechat": 300,
      "qq": 100,
      "weibo": 50,
      "other": 50
    },
    "dailyStats": [
      {
        "date": "2024-01-01",
        "shares": 10,
        "clicks": 50
      }
    ]
  }
}
```

## 错误码
- `400`: 请求参数错误
- `401`: 未授权
- `403`: 禁止访问
- `404`: 资源不存在
- `500`: 服务器错误

## 安全要求
1. 敏感接口使用HTTPS
2. 用户数据加密存储
3. 支付接口签名验证
4. 接口调用频率限制

*文档基于OpenAPI 3.0规范生成*
*生成时间: 2025-08-26*