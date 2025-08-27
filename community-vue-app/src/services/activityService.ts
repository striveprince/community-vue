import api from './api'
import type { Activity, ActivityQueryParams, ActivityCreateData, PaginatedResponse, ApiResponse } from '@/types'

export const activityService = {
  // 获取活动列表
  async getActivities(params?: ActivityQueryParams): Promise<PaginatedResponse<Activity>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Activity>>>('/v1/activities', { params })
      return response.data.data
    } catch (error) {
      console.error('Error fetching activities:', error)
      throw new Error('获取活动列表失败')
    }
  },

  // 获取活动详情
  async getActivityDetail(id: string): Promise<Activity> {
    try {
      const response = await api.get<ApiResponse<Activity>>(`/v1/activities/${id}`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching activity detail:', error)
      throw new Error('获取活动详情失败')
    }
  },

  // 创建活动
  async createActivity(data: ActivityCreateData): Promise<Activity> {
    try {
      const response = await api.post<ApiResponse<Activity>>('/v1/activities/create', data)
      return response.data.data
    } catch (error) {
      console.error('Error creating activity:', error)
      throw new Error('创建活动失败')
    }
  },

  // 更新活动
  async updateActivity(id: string, data: Partial<ActivityCreateData>): Promise<Activity> {
    try {
      const response = await api.put<ApiResponse<Activity>>(`/v1/activities/${id}`, data)
      return response.data.data
    } catch (error) {
      console.error('Error updating activity:', error)
      throw new Error('更新活动失败')
    }
  },

  // 删除活动
  async deleteActivity(id: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/v1/activities/${id}`)
    } catch (error) {
      console.error('Error deleting activity:', error)
      throw new Error('删除活动失败')
    }
  },

  // 预约活动
  async registerActivity(activityId: string, registerData: {
    ticketId: string
    quantity: number
    contactInfo: {
      name: string
      phone: string
      email?: string
    }
    remark?: string
  }): Promise<any> {
    try {
      const response = await api.post<ApiResponse<any>>(
        `/v1/activities/${activityId}/join`,
        registerData
      )
      return response.data.data
    } catch (error) {
      console.error('Error registering activity:', error)
      throw new Error('预约活动失败')
    }
  },

  // 取消预约
  async cancelRegistration(activityId: string, registrationId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(
        `/v1/activities/${activityId}/registrations/${registrationId}`
      )
    } catch (error) {
      console.error('Error canceling registration:', error)
      throw new Error('取消预约失败')
    }
  },

  // 获取我的预约
  async getMyRegistrations(params?: {
    page?: number
    size?: number
    status?: string
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        '/v1/activities/my-registrations',
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching my registrations:', error)
      throw new Error('获取我的预约失败')
    }
  },

  // 获取活动参与者列表
  async getActivityParticipants(activityId: string, params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        `/v1/activities/${activityId}/participants`,
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching activity participants:', error)
      throw new Error('获取活动参与者失败')
    }
  },

  // 搜索活动
  async searchActivities(keyword: string, params?: ActivityQueryParams): Promise<PaginatedResponse<Activity>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Activity>>>(
        '/v1/activities/search',
        { 
          params: {
            keyword,
            ...params
          }
        }
      )
      return response.data.data
    } catch (error) {
      console.error('Error searching activities:', error)
      throw new Error('搜索活动失败')
    }
  },

  // 获取热门活动
  async getPopularActivities(limit: number = 10): Promise<Activity[]> {
    try {
      const response = await api.get<ApiResponse<Activity[]>>(
        '/v1/home/popular-activities',
        { params: { limit } }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching popular activities:', error)
      throw new Error('获取热门活动失败')
    }
  },

  // 获取推荐活动
  async getRecommendedActivities(limit: number = 6): Promise<Activity[]> {
    try {
      const response = await api.get<ApiResponse<Activity[]>>(
        '/v1/home/recommendations',
        { params: { limit } }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching recommended activities:', error)
      throw new Error('获取推荐活动失败')
    }
  },

  // 提交活动评价
  async submitReview(activityId: string, reviewData: {
    rating: number
    comment: string
    images?: string[]
  }): Promise<any> {
    try {
      const response = await api.post<ApiResponse<any>>(
        `/v1/activity-reviews/create`,
        reviewData
      )
      return response.data.data
    } catch (error) {
      console.error('Error submitting review:', error)
      throw new Error('提交评价失败')
    }
  },

  // 获取活动评价列表
  async getActivityReviews(activityId: string, params?: {
    page?: number
    size?: number
    sort?: 'latest' | 'rating'
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        `/v1/activity-reviews/search`,
        { params: { activityId, ...params } }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching activity reviews:', error)
      throw new Error('获取活动评价失败')
    }
  },

  // 获取我的评价
  async getMyReviews(params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        '/v1/activity-reviews/my',
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching my reviews:', error)
      throw new Error('获取我的评价失败')
    }
  },

  // 更新评价
  async updateReview(reviewId: string, reviewData: {
    rating?: number
    comment?: string
    images?: string[]
  }): Promise<any> {
    try {
      const response = await api.put<ApiResponse<any>>(
        `/v1/activity-reviews/${reviewId}`,
        reviewData
      )
      return response.data.data
    } catch (error) {
      console.error('Error updating review:', error)
      throw new Error('更新评价失败')
    }
  },

  // 删除评价
  async deleteReview(reviewId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/v1/activity-reviews/${reviewId}`)
    } catch (error) {
      console.error('Error deleting review:', error)
      throw new Error('删除评价失败')
    }
  },

  // 获取活动统计数据
  async getActivityStats(activityId: string): Promise<{
    totalRegistrations: number
    averageRating: number
    reviewCount: number
    participationRate: number
  }> {
    try {
      const response = await api.get<ApiResponse<any>>(
        `/v1/activities/${activityId}/stats`
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching activity stats:', error)
      throw new Error('获取活动统计数据失败')
    }
  },

  // 获取用户参与的活动
  async getUserActivities(userId: string): Promise<Activity[]> {
    try {
      const response = await api.get<ApiResponse<Activity[]>>(`/v1/users/${userId}/activities`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching user activities:', error)
      throw new Error('获取用户活动失败')
    }
  },

  // 获取用户收藏的活动
  async getUserFavorites(userId: string): Promise<Activity[]> {
    try {
      const response = await api.get<ApiResponse<Activity[]>>(`/v1/users/${userId}/favorites`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching user favorites:', error)
      throw new Error('获取用户收藏失败')
    }
  }
}