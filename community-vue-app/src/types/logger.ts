// 日志级别枚举
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info', 
  WARN = 'warn',
  ERROR = 'error'
}

// 日志上下文接口
export interface LogContext {
  component?: string
  store?: string
  function?: string
  file?: string
  line?: number
  user?: string
  requestId?: string
  [key: string]: any
}

// 日志配置接口
export interface LoggerConfig {
  level: LogLevel
  enableConsole: boolean
  enableFile?: boolean
  maxFileSize?: number
  context?: LogContext
}

// 日志条目接口
export interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  context: LogContext
  data?: any
}

// Vue组件中的日志方法接口
export interface ComponentLogger {
  debug: (message: string, data?: any) => void
  info: (message: string, data?: any) => void
  warn: (message: string, data?: any) => void
  error: (message: string, data?: any) => void
  time: <T>(operation: string, fn: () => T, warnThreshold?: number) => T
  setContext: (context: Partial<LogContext>) => void
  clearContext: () => void
}

// 全局日志实例类型
export interface GlobalLogger extends ComponentLogger {
  // 可以添加全局特有的方法
}

// Vue实例上的日志属性
declare module 'vue' {
  interface ComponentCustomProperties {
    $log: ComponentLogger
  }
}