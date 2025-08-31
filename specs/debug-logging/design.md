# 技术设计: 调试日志系统

## 1. 架构概述
调试日志系统将采用分层架构，包含核心日志服务、环境配置、上下文收集器和集成模块。系统将无缝集成到现有的Vue 3 + TypeScript + Pinia架构中。

```mermaid
graph TB
    subgraph "日志系统架构"
        A[应用层: Vue组件/Pinia stores/Services]
        B[日志服务层: Logger Service]
        C[环境配置层: Config & Env Vars]
        D[输出层: Console/Browser DevTools]
        
        A --> B
        B --> C
        C --> D
    end
    
    subgraph "集成点"
        E[API拦截器]
        F[Vue错误处理]
        G[Pinia Actions]
        H[组件生命周期]
        
        E --> B
        F --> B
        G --> B
        H --> B
    end
```

## 2. 数据模型/接口设计

### 日志级别枚举
```typescript
enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error'
}
```

### 日志配置接口
```typescript
interface LoggerConfig {
  level: LogLevel
  enableConsole: boolean
  enableFile?: boolean
  maxFileSize?: number
  context?: Record<string, any>
}
```

### 日志条目接口
```typescript
interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context: {
    component?: string
    store?: string
    function?: string
    file?: string
    line?: number
    user?: string
    requestId?: string
  }
  data?: any
}
```

## 3. 关键组件与测试策略

### 核心组件
1. **Logger Service** (`/services/logger.ts`)
   - 提供统一的日志接口
   - 处理日志级别过滤
   - 管理日志上下文

2. **Vue插件** (`/plugins/logger.ts`)
   - 全局注册日志服务
   - 提供组件内使用方式 `this.$log`

3. **API拦截器增强** (`/services/api.ts`)
   - 自动记录网络请求日志
   - 记录响应时间和错误信息

4. **Pinia插件** (`/plugins/piniaLogger.ts`)
   - 自动记录store actions执行
   - 跟踪状态变化

### 测试策略
- **单元测试**: 测试Logger Service的核心功能
- **集成测试**: 验证Vue组件、Pinia stores中的日志集成
- **E2E测试**: 验证生产环境下的日志行为
- **性能测试**: 确保日志系统不会影响应用性能

## 4. 环境配置
```typescript
// .env.development
VITE_LOG_LEVEL=debug
VITE_LOG_ENABLE_CONSOLE=true

// .env.production  
VITE_LOG_LEVEL=error
VITE_LOG_ENABLE_CONSOLE=false
```

## 5. 性能考虑
- 使用条件编译移除生产环境的调试日志
- 异步日志处理避免阻塞主线程
- 日志采样机制防止日志洪水