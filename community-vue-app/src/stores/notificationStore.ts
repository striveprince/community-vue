import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Notification } from '@/types'
import { notificationService } from '@/services/notificationService'

export const useNotificationStore = defineStore('notification', () => {
  // 状态
  const notifications = ref<Notification[]>([])
  const unreadCount = ref<number>(0)
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  // 计算属性
  const hasUnread = computed(() => unreadCount.value > 0)
  const importantNotifications = computed(() => 
    notifications.value.filter(n => n.priority === 'high' && !n.isRead)
  )

  // Actions
  const loadNotifications = async (params?: {
    page?: number
    size?: number
    type?: string
    isRead?: boolean
  }) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await notificationService.getNotifications(params || {})
      notifications.value = response.data.items
      return response.data
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载通知失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const loadUnreadCount = async () => {
    try {
      const response = await notificationService.getUnreadCount()
      unreadCount.value = response.data.count
      return response.data.count
    } catch (err) {
      console.error('获取未读数量失败:', err)
      return 0
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationService.markAsRead(notificationId)
      
      // 更新本地状态
      const notification = notifications.value.find(n => n.id === notificationId)
      if (notification) {
        notification.isRead = true
      }
      
      // 更新未读计数
      if (unreadCount.value > 0) {
        unreadCount.value--
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '标记已读失败'
      throw err
    }
  }

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead()
      
      // 更新本地状态
      notifications.value.forEach(notification => {
        notification.isRead = true
      })
      
      // 重置未读计数
      unreadCount.value = 0
    } catch (err) {
      error.value = err instanceof Error ? err.message : '标记全部已读失败'
      throw err
    }
  }

  const deleteNotification = async (notificationId: string) => {
    try {
      await notificationService.deleteNotification(notificationId)
      
      // 更新本地状态
      const index = notifications.value.findIndex(n => n.id === notificationId)
      if (index !== -1) {
        const notification = notifications.value[index]
        notifications.value.splice(index, 1)
        
        // 更新未读计数
        if (!notification.isRead && unreadCount.value > 0) {
          unreadCount.value--
        }
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '删除通知失败'
      throw err
    }
  }

  const deleteAllNotifications = async () => {
    try {
      await notificationService.deleteAllNotifications()
      
      // 清空本地状态
      notifications.value = []
      unreadCount.value = 0
    } catch (err) {
      error.value = err instanceof Error ? err.message : '删除全部通知失败'
      throw err
    }
  }

  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      isRead: false,
      createdAt: new Date().toISOString()
    }
    
    notifications.value.unshift(newNotification)
    unreadCount.value++
    
    return newNotification
  }

  const clearError = () => {
    error.value = null
  }

  // 初始化时加载未读数量
  loadUnreadCount()

  return {
    // State
    notifications,
    unreadCount,
    isLoading,
    error,
    
    // Getters
    hasUnread,
    importantNotifications,
    
    // Actions
    loadNotifications,
    loadUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    addNotification,
    clearError
  }
})