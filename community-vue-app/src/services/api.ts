import axios from 'axios'
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ApiResponse } from '@/types'
import { logger } from './logger'

// 创建axios实例
const api: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    const startTime = Date.now()
    const requestId = Math.random().toString(36).substring(2, 15)
    
    // 设置请求上下文
    logger.setContext({ 
      requestId,
      url: config.url,
      method: config.method?.toUpperCase()
    })

    // 记录请求信息
    logger.debug('API Request', {
      url: config.url,
      method: config.method?.toUpperCase(),
      headers: config.headers,
      params: config.params,
      data: config.data
    })

    const token = localStorage.getItem('token')
    if (token) {
      config.headers = config.headers || {} as any
      config.headers.Authorization = `Bearer ${token}`
    }

    // 添加性能监控标记
    ;(config as any).startTime = startTime
    ;(config as any).requestId = requestId

    return config
  },
  (error) => {
    logger.error('API Request Error', {
      error: error.message,
      config: error.config
    })
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<any>>) => {
    const startTime = (response.config as any).startTime
    const requestId = (response.config as any).requestId
    const duration = startTime ? Date.now() - startTime : 0

    // 设置响应上下文
    logger.setContext({ 
      requestId,
      url: response.config.url,
      method: response.config.method?.toUpperCase(),
      status: response.status,
      duration: `${duration}ms`
    })

    // 记录响应信息
    logger.debug('API Response', {
      url: response.config.url,
      method: response.config.method?.toUpperCase(),
      status: response.status,
      statusText: response.statusText,
      duration: `${duration}ms`,
      data: response.data
    })

    // 记录慢请求警告
    if (duration > 1000) {
      logger.warn('Slow API Response', {
        url: response.config.url,
        duration: `${duration}ms`,
        threshold: '1000ms'
      })
    }

    // 如果响应数据有特定的格式（如 { code, message, data }），可以直接返回data
    if (response.data && typeof response.data === 'object' && 'code' in response.data) {
      if (response.data.code === 200) {
        return response
      } else {
        const errorMessage = response.data.message || '请求失败'
        logger.warn('API Business Error', {
          url: response.config.url,
          code: response.data.code,
          message: errorMessage
        })
        return Promise.reject(new Error(errorMessage))
      }
    }
    return response
  },
  (error) => {
    const startTime = error.config?.startTime
    const requestId = error.config?.requestId
    const duration = startTime ? Date.now() - startTime : 0

    // 设置错误上下文
    logger.setContext({ 
      requestId,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      status: error.response?.status,
      duration: `${duration}ms`
    })

    // 记录错误信息
    logger.error('API Error', {
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      status: error.response?.status,
      statusText: error.response?.statusText,
      error: error.message,
      response: error.response?.data,
      duration: `${duration}ms`
    })

    // 处理HTTP错误状态
    if (error.response?.status === 401) {
      // Token过期，清除本地存储并跳转到登录页
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('user')
      window.location.href = '/login'
    } else if (error.response?.status === 403) {
      return Promise.reject(new Error('没有权限访问该资源'))
    } else if (error.response?.status === 404) {
      return Promise.reject(new Error('请求的资源不存在'))
    } else if (error.response?.status >= 500) {
      return Promise.reject(new Error('服务器内部错误'))
    }
    
    return Promise.reject(error)
  }
)

export default api