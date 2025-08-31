import api from './api'
import type { 
  Notification as NotificationType,
  PaginatedResponse,
  ApiResponse 
} from '@/types'

export interface Notification {
  id: string
  type: 'system' | 'activity' | 'social' | 'payment'
  title: string
  content: string
  relatedId?: string
  relatedType?: string
  isRead: boolean
  createdAt: string
  expiresAt?: string
  priority: 'low' | 'medium' | 'high'
}

export const notificationService = {
  // 获取通知列表
  async getNotifications(params: {
    page?: number
    size?: number
    type?: string
    isRead?: boolean
  }): Promise<ApiResponse<PaginatedResponse<Notification>>> {
    const response = await api.get('/v1/notifications', { params })
    return response.data
  },

  // 标记通知为已读
  async markAsRead(notificationId: string): Promise<ApiResponse<void>> {
    const response = await api.put(`/v1/notifications/${notificationId}/read`)
    return response.data
  },

  // 标记所有极通知为已读
  async markAllAsRead(): Promise<ApiResponse<void>> {
    const response = await api.put('/v1/notifications/read-all')
    return response.data
  },

  // 删除通知
  async deleteNotification(notificationId: string): Promise<ApiResponse<void>> {
    const response = await api.delete(`/v1/notifications/${notificationId}`)
    return response.data
  },

  // 删除所有通知
  async deleteAllNotifications(): Promise<ApiResponse<void>> {
    const response = await api.delete('/v1/notifications')
    return response.data
  },

  // 获取未读通知数量
  async getUnreadCount(): Promise<ApiResponse<{ count: number }>> {
    const response = await api.get('/v1/notifications/unread-count')
    return response.data
  },

  // 创建通知（系统管理员用）
  async createNotification(data: {
    type: string
    title: string
    content: string
    relatedId?: string
    relatedType?: string
    priority?: 'low' | 'medium' | 'high'
    expiresAt?: string
  }): Promise<ApiResponse<Notification>> {
    const response = await api.post('/v1/notifications', data)
    return response.data
  }
}

export default notificationService