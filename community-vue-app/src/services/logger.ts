import type { LogLevel, LoggerConfig, LogEntry, LogContext } from '@/types'

// 日志级别枚举
export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error'
}

// 日志级别权重
const LogLevelWeight: Record<LogLevel, number> = {
  [LogLevel.DEBUG]: 0,
  [LogLevel.INFO]: 1,
  [LogLevel.WARN]: 2,
  [LogLevel.ERROR]: 3
}

// 默认配置
const defaultConfig: LoggerConfig = {
  level: LogLevel.INFO,
  enableConsole: true,
  enableFile: false,
  maxFileSize: 1024 * 1024, // 1MB
  context: {}
}

class LoggerService {
  private config: LoggerConfig
  private context: LogContext = {}

  constructor(config: Partial<LoggerConfig> = {}) {
    this.config = { ...defaultConfig, ...config }
    this.loadEnvironmentConfig()
  }

  // 加载环境配置
  private loadEnvironmentConfig() {
    const envLevel = import.meta.env.VITE_LOG_LEVEL as LogLevel
    const envEnableConsole = import.meta.env.VITE_LOG_ENABLE_CONSOLE

    if (envLevel && Object.values(LogLevel).includes(envLevel)) {
      this.config.level = envLevel
    }

    if (envEnableConsole !== undefined) {
      this.config.enableConsole = envEnableConsole === 'true'
    }
  }

  // 检查是否应该记录该级别的日志
  private shouldLog(level: LogLevel): boolean {
    const currentWeight = LogLevelWeight[level]
    const configWeight = LogLevelWeight[this.config.level]
    return currentWeight >= configWeight
  }

  // 获取调用上下文信息
  private getCallerContext(): Partial<LogContext> {
    try {
      const error = new Error()
      const stack = error.stack?.split('\n') || []
      
      // 查找调用logger的文件和行号
      const callerLine = stack[3]?.trim() || ''
      const match = callerLine.match(/at (.+) \((.+):(\d+):(\d+)\)/) || 
                    callerLine.match(/at (.+):(\d+):(\d+)/)
      
      if (match) {
        const filePath = match[2] || match[1]
        const fileName = filePath.split('/').pop() || filePath
        const lineNumber = parseInt(match[3] || match[2], 10)
        
        return {
          file: fileName,
          line: lineNumber,
          function: match[1]?.split('.').pop() || 'anonymous'
        }
      }
    } catch (error) {
      // 忽略获取上下文信息的错误
    }
    
    return {}
  }

  // 格式化日志条目
  private formatEntry(level: LogLevel, message: string, data?: any): LogEntry {
    const timestamp = new Date().toISOString()
    const callerContext = this.getCallerContext()
    
    return {
      timestamp,
      level,
      message,
      context: {
        ...this.context,
        ...callerContext
      },
      data
    }
  }

  // 输出到控制台
  private outputToConsole(entry: LogEntry) {
    if (!this.config.enableConsole) return

    const { timestamp, level, message, context, data } = entry
    const styles = {
      [LogLevel.DEBUG]: 'color: #666; background: #f0f0f0;',
      [LogLevel.INFO]: 'color: #007acc; background: #e3f2fd;',
      [LogLevel.WARN]: 'color: #ff9800; background: #fff3e0;',
      [LogLevel.ERROR]: 'color: #d32f2f; background: #ffebee;'
    }

    const logArgs: any[] = [
      `%c[${timestamp}] [${level.toUpperCase()}] ${message}`,
      styles[level]
    ]

    if (Object.keys(context).length > 0) {
      logArgs.push('\nContext:', context)
    }

    if (data !== undefined) {
      logArgs.push('\nData:', data)
    }

    // 使用对应的console方法
    const consoleMethod = console[level] || console.log
    consoleMethod.apply(console, logArgs)
  }

  // 设置上下文信息
  setContext(context: Partial<LogContext>) {
    this.context = { ...this.context, ...context }
  }

  // 清除上下文信息
  clearContext() {
    this.context = {}
  }

  // 调试日志
  debug(message: string, data?: any) {
    if (!this.shouldLog(LogLevel.DEBUG)) return
    
    const entry = this.formatEntry(LogLevel.DEBUG, message, data)
    this.outputToConsole(entry)
  }

  // 信息日志
  info(message: string, data?: any) {
    if (!this.shouldLog(LogLevel.INFO)) return
    
    const entry = this.formatEntry(LogLevel.INFO, message, data)
    this.outputToConsole(entry)
  }

  // 警告日志
  warn(message: string, data?: any) {
    if (!this.shouldLog(LogLevel.WARN)) return
    
    const entry = this.formatEntry(LogLevel.WARN, message, data)
    this.outputToConsole(entry)
  }

  // 错误日志
  error(message: string, data?: any) {
    if (!this.shouldLog(LogLevel.ERROR)) return
    
    const entry = this.formatEntry(LogLevel.ERROR, message, data)
    this.outputToConsole(entry)
  }

  // 性能监控
  time<T>(operation: string, fn: () => T, warnThreshold = 1000): T {
    const startTime = performance.now()
    
    try {
      const result = fn()
      const endTime = performance.now()
      const duration = endTime - startTime

      this.debug(`Performance: ${operation}`, {
        duration: `${duration.toFixed(2)}ms`,
        operation
      })

      if (duration > warnThreshold) {
        this.warn(`Slow operation: ${operation}`, {
          duration: `${duration.toFixed(2)}ms`,
          threshold: `${warnThreshold}ms`
        })
      }

      return result
    } catch (error) {
      const endTime = performance.now()
      const duration = endTime - startTime

      this.error(`Performance error: ${operation}`, {
        duration: `${duration.toFixed(2)}ms`,
        operation,
        error: error instanceof Error ? error.message : String(error)
      })

      throw error
    }
  }
}

// 创建全局logger实例
export const logger = new LoggerService()

export default logger