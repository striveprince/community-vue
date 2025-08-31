import { PiniaPluginContext } from 'pinia'
import { logger } from '@/services/logger'

// Pinia日志插件
export function piniaLoggerPlugin(context: PiniaPluginContext) {
  const { store } = context
  
  // 为store添加日志上下文
  const storeLogger = {
    debug: (message: string, data?: any) => {
      logger.setContext({ store: store.$id })
      logger.debug(message, data)
    },
    
    info: (message: string, data?: any) => {
      logger.setContext({ store: store.$id })
      logger.info(message, data)
    },
    
    warn: (message: string, data?: any) => {
      logger.setContext({ store: store.$id })
      logger.warn(message, data)
    },
    
    error: (message: string, data?: any) => {
      logger.setContext({ store: store.$id })
      logger.error(message, data)
    },
    
    time: <T>(operation: string, fn: () => T, warnThreshold?: number): T => {
      logger.setContext({ store: store.$id })
      return logger.time(operation, fn, warnThreshold)
    }
  }

  // 为store添加$log属性
  store.$log = storeLogger

  // 包装所有actions添加日志
  const originalActions = { ...store }
  
  Object.keys(store.$state).forEach(key => {
    delete (store as any)[key]
  })
  
  Object.keys(originalActions).forEach(actionName => {
    if (typeof originalActions[actionName] === 'function') {
      ;(store as any)[actionName] = async (...args: any[]) => {
        const startTime = Date.now()
        
        // 记录action开始
        storeLogger.debug(`Action started: ${actionName}`, {
          arguments: args,
          state: store.$state
        })

        try {
          const result = await originalActions[actionName].apply(store, args)
          const duration = Date.now() - startTime

          // 记录action成功
          storeLogger.info(`Action completed: ${actionName}`, {
            duration: `${duration}ms`,
            result,
            newState: store.$state
          })

          // 记录慢action警告
          if (duration > 500) {
            storeLogger.warn(`Slow action: ${actionName}`, {
              duration: `${duration}ms`,
              threshold: '500ms'
            })
          }

          return result
        } catch (error) {
          const duration = Date.now() - startTime

          // 记录action失败
          storeLogger.error(`Action failed: ${actionName}`, {
            duration: `${duration}ms`,
            error: error instanceof Error ? error.message : String(error),
            state: store.$state
          })

          throw error
        }
      }
    } else {
      ;(store as any)[actionName] = originalActions[actionName]
    }
  })

  // 监听state变化
  store.$subscribe((mutation, state) => {
    storeLogger.debug('State changed', {
      mutation,
      newState: state
    })
  })

  // 监听action错误
  store.$onAction(({ name, store, args, after, onError }) => {
    onError((error) => {
      storeLogger.error(`Action error in ${name}: ${error.message}`, {
        arguments: args,
        error
      })
    })
  })
}

// 扩展PiniaStore类型
declare module 'pinia' {
  export interface PiniaCustomProperties {
    $log: {
      debug: (message: string, data?: any) => void
      info: (message: string, data?: any) => void
      warn: (message: string, data?: any) => void
      error: (message: string, data?: any) => void
      time: <T>(operation: string, fn: () => T, warnThreshold?: number) => T
    }
  }
}

export default piniaLoggerPlugin