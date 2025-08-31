import { type App } from 'vue'
import { logger } from '@/services/logger'
import type { ComponentLogger } from '@/types'

// Vue组件中的日志实例
class VueComponentLogger implements ComponentLogger {
  private componentName: string
  private componentContext: Record<string, any> = {}

  constructor(componentName: string) {
    this.componentName = componentName
    this.setContext({ component: componentName })
  }

  setContext(context: Record<string, any>) {
    this.componentContext = { ...this.componentContext, ...context }
    logger.setContext(this.componentContext)
  }

  clearContext() {
    this.componentContext = {}
    logger.clearContext()
  }

  debug(message: string, data?: any) {
    logger.debug(message, data)
  }

  info(message: string, data?: any) {
    logger.info(message, data)
  }

  warn(message: string, data?: any) {
    logger.warn(message, data)
  }

  error(message: string, data?: any) {
    logger.error(message, data)
  }

  time<T>(operation: string, fn: () => T, warnThreshold?: number): T {
    return logger.time(operation, fn, warnThreshold)
  }
}

// Vue日志插件
const loggerPlugin = {
  install(app: App) {
    // 全局错误处理
    app.config.errorHandler = (error, instance, info) => {
      const componentName = instance?.$options.name || 'UnknownComponent'
      logger.error(`Vue error in ${componentName}: ${error.message}`, {
        error,
        info,
        component: componentName
      })
    }

    // 全局警告处理
    app.config.warnHandler = (msg, instance, trace) => {
      const componentName = instance?.$options.name || 'UnknownComponent'
      logger.warn(`Vue warning in ${componentName}: ${msg}`, {
        trace,
        component: componentName
      })
    }

    // 在组件实例上添加 $log 属性
    app.mixin({
      beforeCreate() {
        const options = this.$options
        const componentName = options.name || 'AnonymousComponent'
        
        if (options.logger !== false) {
          this.$log = new VueComponentLogger(componentName)
        }
      },
      
      errorCaptured(error, instance, info) {
        const componentName = instance?.$options.name || 'UnknownComponent'
        logger.error(`Error captured in ${componentName}: ${error.message}`, {
          error,
          info,
          component: componentName
        })
        return true // 继续传播错误
      }
    })

    // 全局提供logger实例
    app.provide('logger', logger)
  }
}

export default loggerPlugin