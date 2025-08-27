# Vue 3 前端架构设计文档

## 一、技术栈选型

### 1.1 核心框架
- **Vue 3** - 主框架，使用Composition API
- **TypeScript** - 类型支持
- **Vite** - 构建工具，提供快速开发体验

### 1.2 状态管理
- **Pinia** - 现代化状态管理，替代Vuex
- **VueUse** - 组合式工具库

### 1.3 UI组件库
- **Naive UI** - 现代化UI组件库，支持TypeScript
- **Tailwind CSS** - 原子化CSS框架

### 1.4 路由与导航
- **Vue Router 4** - 路由管理
- **Vue I18n** - 国际化支持

### 1.5 网络请求
- **Axios** - HTTP客户端
- **TanStack Query (Vue Query)** - 服务端状态管理

### 1.6 开发工具
- **ESLint** + **Prettier** - 代码规范
- **Husky** + **lint-staged** - Git钩子
- **Vitest** - 单元测试框架

## 二、项目结构

```
src/
├── components/          # 公共组件
│   ├── ui/             # 基础UI组件
│   ├── layout/         # 布局组件
│   └── business/       # 业务组件
├── composables/        # 组合式函数
├── stores/             # Pinia状态管理
├── router/             # 路由配置
├── views/              # 页面组件
├── services/           # API服务层
├── types/              # TypeScript类型定义
├── utils/              # 工具函数
├── assets/             # 静态资源
├── styles/             # 样式文件
└── locales/            # 国际化配置
```

## 三、核心模块设计

### 3.1 用户认证模块
```typescript
// stores/auth.ts
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref<string>('')
  
  const login = async (credentials: LoginCredentials) => {
    // 登录逻辑
  }
  
  const logout = async () => {
    // 登出逻辑
  }
  
  return { user, token, login, logout }
})
```

### 3.2 活动管理模块
```typescript
// stores/activity.ts
export const useActivityStore = defineStore('activity', () => {
  const activities = ref<Activity[]>([])
  const currentActivity = ref<Activity | null>(null)
  
  const fetchActivities = async (params?: ActivityQueryParams) => {
    // 获取活动列表
  }
  
  const createActivity = async (activityData: ActivityCreateData) => {
    // 创建活动
  }
  
  return { activities, currentActivity, fetchActivities, createActivity }
})
```

### 3.3 社群聊天模块
```typescript
// composables/useChat.ts
export const useChat = (groupId: string) => {
  const messages = ref<ChatMessage[]>([])
  const isConnected = ref(false)
  
  const connect = () => {
    // WebSocket连接
  }
  
  const sendMessage = (content: string) => {
    // 发送消息
  }
  
  return { messages, isConnected, connect, sendMessage }
}
```

## 四、API服务设计

### 4.1 HTTP客户端配置
```typescript
// services/api.ts
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
})

// 请求拦截器
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 处理未授权
    }
    return Promise.reject(error)
  }
)
```

### 4.2 服务模块划分
```typescript
// services/activityService.ts
export const activityService = {
  getActivities: (params?: ActivityQueryParams) => 
    api.get<PaginatedResponse<Activity>>('/activities', { params }),
  
  getActivity: (id: string) => 
    api.get<Activity>(`/activities/${id}`),
  
  createActivity: (data: ActivityCreateData) => 
    api.post<Activity>('/activities', data),
}

// services/chatService.ts
export const chatService = {
  getMessages: (groupId: string, params?: PaginationParams) => 
    api.get<ChatMessage[]>(`/groups/${groupId}/messages`, { params }),
  
  sendMessage: (groupId: string, content: string) => 
    api.post(`/groups/${groupId}/messages`, { content }),
}
```

## 五、路由设计

### 5.1 路由配置
```typescript
// router/index.ts
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('@/views/HomeView.vue'),
        meta: { requiresAuth: false }
      },
      {
        path: 'activities',
        name: 'activities',
        component: () => import('@/views/ActivitiesView.vue')
      },
      {
        path: 'activity/:id',
        name: 'activity-detail',
        component: () => import('@/views/ActivityDetailView.vue')
      },
      {
        path: 'groups/:id/chat',
        name: 'group-chat',
        component: () => import('@/views/GroupChatView.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
]
```

### 5.2 路由守卫
```typescript
// router/guards.ts
export const authGuard: NavigationGuard = (to, from, next) => {
  const authStore = useAuthStore()
  
  if (to.meta.requiresAuth && !authStore.token) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
}
```

## 六、状态管理设计

### 6.1 用户状态
```typescript
// stores/user.ts
export const useUserStore = defineStore('user', () => {
  const profile = ref<UserProfile | null>(null)
  const preferences = ref<UserPreferences>({})
  const socialConnections = ref<SocialConnections>({
    followers: [],
    following: [],
    friends: []
  })
  
  const updateProfile = async (data: ProfileUpdateData) => {
    // 更新用户资料
  }
  
  return { profile, preferences, socialConnections, updateProfile }
})
```

### 6.2 活动推荐状态
```typescript
// stores/recommendation.ts
export const useRecommendationStore = defineStore('recommendation', () => {
  const socialRecommendations = ref<Activity[]>([])
  const trendingRecommendations = ref<Activity[]>([])
  const personalizedRecommendations = ref<Activity[]>([])
  
  const fetchRecommendations = async () => {
    // 获取推荐内容
  }
  
  return {
    socialRecommendations,
    trendingRecommendations,
    personalizedRecommendations,
    fetchRecommendations
  }
})
```

## 七、组件设计规范

### 7.1 组件命名规范
- PascalCase命名（如：ActivityCard.vue）
- 业务组件前缀（如：ActivityList.vue, GroupChat.vue）
- 基础组件前缀（如：BaseButton.vue, BaseInput.vue）

### 7.2 Props定义规范
```typescript
// components/ActivityCard.vue
interface Props {
  activity: Activity
  showActions?: boolean
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  showActions: true,
  size: 'medium'
})
```

### 7.3 事件发射规范
```typescript
// components/ActivityCard.vue
const emit = defineEmits<{
  (e: 'register', activityId: string): void
  (e: 'share', activity: Activity): void
  (e: 'like', activityId: string): void
}>()
```

## 八、性能优化策略

### 8.1 代码分割
```typescript
// 路由懒加载
const HomeView = () => import('@/views/HomeView.vue')
const ActivitiesView = () => import('@/views/ActivitiesView.vue')
```

### 8.2 数据缓存
```typescript
// 使用Vue Query进行数据缓存
const { data: activities, isLoading } = useQuery({
  queryKey: ['activities', params],
  queryFn: () => activityService.getActivities(params),
  staleTime: 5 * 60 * 1000, // 5分钟缓存
})
```

### 8.3 图片优化
- 使用WebP格式
- 懒加载图片
- 响应式图片尺寸

## 九、测试策略

### 9.1 单元测试
```typescript
// tests/unit/ActivityCard.spec.ts
describe('ActivityCard', () => {
  it('renders activity information correctly', () => {
    const activity = mockActivity()
    const wrapper = mount(ActivityCard, {
      props: { activity }
    })
    
    expect(wrapper.text()).toContain(activity.title)
    expect(wrapper.text()).toContain(activity.organizer)
  })
})
```

### 9.2 E2E测试
```typescript
// tests/e2e/activity.spec.ts
describe('Activity Flow', () => {
  it('should create and publish an activity', () => {
    cy.login()
    cy.visit('/activities/create')
    cy.get('[data-testid="activity-title"]').type('Test Activity')
    // ... 填写表单
    cy.get('[data-testid="publish-button"]').click()
    cy.contains('Activity published successfully').should('be.visible')
  })
})
```

## 十、部署配置

### 10.1 环境变量
```env
# .env.development
VITE_API_BASE_URL=http://localhost:3000/api
VITE_WS_BASE_URL=ws://localhost:3000
VITE_APP_TITLE=Community Platform (Dev)

# .env.production
VITE_API_BASE_URL=https://api.example.com/api
VITE_WS_BASE_URL=wss://api.example.com
VITE_APP_TITLE=Community Platform
```

### 10.2 Docker配置
```dockerfile
# Dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
```

## 十一、监控与错误处理

### 11.1 错误边界
```typescript
// components/ErrorBoundary.vue
const error = ref<Error | null>(null)

onErrorCaptured((err) => {
  error.value = err
  // 上报错误到监控系统
  logErrorToService(err)
  return false
})
```

### 11.2 性能监控
```typescript
// 使用Web Vitals监控性能
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals'

getCLS(console.log)
getFID(console.log)
getFCP(console.log)
getLCP(console.log)
getTTFB(console.log)
```

## 十二、开发规范

### 12.1 Git工作流
- 使用Git Flow分支模型
- 功能分支：feature/功能名称
- 修复分支：fix/问题描述
- 发布分支：release/版本号

### 12.2 提交规范
```
feat: 添加新的活动创建功能
fix: 修复活动列表分页问题
docs: 更新API文档
style: 调整UI组件样式
refactor: 重构认证模块
test: 添加活动卡片测试用例
chore: 更新依赖包版本
```

## 十三、浏览器兼容性

- Chrome ≥ 88
- Firefox ≥ 85
- Safari ≥ 14
- Edge ≥ 88

## 十四、安全考虑

- XSS防护：对用户输入进行转义
- CSRF防护：使用Token验证
- CSP策略：内容安全策略
- HTTPS强制：生产环境强制HTTPS

---

**版本记录**
- v1.0 (2024-XX-XX): 初始版本，基于产品需求文档设计
- 技术栈：Vue 3 + TypeScript + Pinia + Vite + Naive UI