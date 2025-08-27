import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { activityService } from '@/services/activityService'
import type { Activity, ActivityQueryParams, ActivityCreateData, PaginatedResponse } from '@/types'

export const useActivityStore = defineStore('activity', () => {
  // 状态
  const activities = ref<Activity[]>([])
  const currentActivity = ref<Activity | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const totalCount = ref(0)

  // 计算属性
  const featuredActivities = computed(() => {
    return activities.value.filter(activity => 
      activity.status === 'published' && 
      new Date(activity.startTime) > new Date()
    ).slice(0, 6)
  })

  const upcomingActivities = computed(() => {
    return activities.value.filter(activity => 
      activity.status === 'published' && 
      new Date(activity.startTime) > new Date()
    )
  })

  const ongoingActivities = computed(() => {
    const now = new Date()
    return activities.value.filter(activity => 
      activity.status === 'published' && 
      new Date(activity.startTime) <= now && 
      new Date(activity.endTime) >= now
    )
  })

  // Actions
  const loadActivities = async (params?: ActivityQueryParams) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response: PaginatedResponse<Activity> = await activityService.getActivities(params)
      activities.value = response.items
      totalCount.value = response.total
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载活动列表失败'
      console.error('Error loading activities:', err)
    } finally {
      isLoading.value = false
    }
  }

  const getActivityDetail = async (id: string): Promise<Activity> => {
    isLoading.value = true
    error.value = null
    
    try {
      const activity = await activityService.getActivityDetail(id)
      currentActivity.value = activity
      return activity
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取活动详情失败'
      console.error('Error loading activity detail:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const createActivity = async (data: ActivityCreateData) => {
    isLoading.value = true
    error.value = null
    
    try {
      const activity = await activityService.createActivity(data)
      activities.value.unshift(activity)
      return activity
    } catch (err) {
      error.value = err instanceof Error ? err.message : '创建活动失败'
      console.error('Error creating activity:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const registerActivity = async (activityId: string, registerData: any) => {
    isLoading.value = true
    error.value = null
    
    try {
      const result = await activityService.registerActivity(activityId, registerData)
      
      // 更新活动参与人数
      const activity = activities.value.find(a => a.id === activityId)
      if (activity) {
        activity.participantCount += registerData.quantity
      }
      
      if (currentActivity.value?.id === activityId) {
        currentActivity.value.participantCount += registerData.quantity
      }
      
      return result
    } catch (err) {
      error.value = err instanceof Error ? err.message : '预约活动失败'
      console.error('Error registering activity:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const getRelatedActivities = async (category: string, excludeId: string): Promise<Activity[]> => {
    try {
      const response = await activityService.getActivities({
        category,
        page: 1,
        size: 4
      })
      
      return response.items.filter(activity => activity.id !== excludeId)
    } catch (err) {
      console.error('Error loading related activities:', err)
      return []
    }
  }

  const getUserActivities = async (userId: string): Promise<Activity[]> => {
    isLoading.value = true
    try {
      const activities = await activityService.getUserActivities(userId)
      return activities
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取用户活动失败'
      console.error('Error fetching user activities:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const getUserFavorites = async (userId: string): Promise<Activity[]> => {
    isLoading.value = true
    try {
      const favorites = await activityService.getUserFavorites(userId)
      return favorites
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取用户收藏失败'
      console.error('Error fetching user favorites:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const clearError = () => {
    error.value = null
  }

  return {
    // State
    activities,
    currentActivity,
    isLoading,
    error,
    totalCount,
    
    // Getters
    featuredActivities,
    upcomingActivities,
    ongoingActivities,
    
    // Actions
    loadActivities,
    getActivityDetail,
    createActivity,
    registerActivity,
    getRelatedActivities,
    getUserActivities,
    getUserFavorites,
    clearError
  }
})