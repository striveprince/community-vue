import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  getPersonalizedRecommendations,
  getHotActivities,
  getPopularUsers,
  getPopularGroups,
  getLocationBasedRecommendations,
  getInterestBasedRecommendations,
  recordFeedback,
  type Recommendation,
  type RecommendationRequest
} from '@/services/recommendationService'
import type { Activity, User, Group } from '@/types'

interface RecommendationState {
  personalized: Recommendation[]
  hotActivities: Activity[]
  popularUsers: User[]
  popularGroups: Group[]
  locationBased: Activity[]
  interestBased: Recommendation[]
  isLoading: boolean
  lastUpdated: Date | null
}

export const useRecommendationStore = defineStore('recommendation', () => {
  // State
  const personalized = ref<Recommendation[]>([])
  const hotActivities = ref<Activity[]>([])
  const popularUsers = ref<User[]>([])
  const popularGroups = ref<Group[]>([])
  const locationBased = ref<Activity[]>([])
  const interestBased = ref<Recommendation[]>([])
  const isLoading = ref(false)
  const lastUpdated = ref<Date | null>(null)

  // Getters
  const allRecommendations = computed(() => [
    ...personalized.value,
    ...hotActivities.value.map(activity => ({
      id: activity.id,
      type: 'activity' as const,
      score: 0.8,
      reason: '热门活动',
      data: activity
    })),
    ...popularUsers.value.map(user => ({
      id: user.id,
      type: 'user' as const,
      score: 0.7,
      reason: '热门用户',
      data: user
    })),
    ...popularGroups.value.map(group => ({
      id: group.id,
      type: 'group' as const,
      score: 0.6,
      reason: '热门群组',
      data: group
    }))
  ])

  const hasRecommendations = computed(() => allRecommendations.value.length > 0)
  const shouldRefresh = computed(() => {
    if (!lastUpdated.value) return true
    const now = new Date()
    const diffInMinutes = (now.getTime() - lastUpdated.value.getTime()) / (1000 * 60)
    return diffInMinutes > 30 // 30分钟刷新一次
  })

  // Actions
  const loadAllRecommendations = async (force = false) => {
    if (!force && !shouldRefresh.value && hasRecommendations.value) return

    isLoading.value = true
    try {
      await Promise.all([
        loadPersonalizedRecommendations(),
        loadHotActivities(),
        loadPopularUsers(),
        loadPopularGroups()
      ])
      lastUpdated.value = new Date()
    } catch (error) {
      console.error('加载推荐失败:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const loadPersonalizedRecommendations = async (params?: RecommendationRequest) => {
    try {
      personalized.value = await getPersonalizedRecommendations(params)
    } catch (error) {
      console.error('加载个性化推荐失败:', error)
      throw error
    }
  }

  const loadHotActivities = async (limit = 10) => {
    try {
      hotActivities.value = await getHotActivities(limit)
    } catch (error) {
      console.error('加载热门活动失败:', error)
      throw error
    }
  }

  const loadPopularUsers = async (limit = 10) => {
    try {
      popularUsers.value = await getPopularUsers(limit)
    } catch (error) {
      console.error('加载热门用户失败:', error)
      throw error
    }
  }

  const loadPopularGroups = async (limit = 10) => {
    try {
      popularGroups.value = await getPopularGroups(limit)
    } catch (error) {
      console.error('加载热门群组失败:', error)
      throw error
    }
  }

  const loadLocationBasedRecommendations = async (
    latitude: number,
    longitude: number,
    radius = 10,
    limit = 10
  ) => {
    try {
      locationBased.value = await getLocationBasedRecommendations(
        latitude,
        longitude,
        radius,
        limit
      )
    } catch (error) {
      console.error('加载位置推荐失败:', error)
      throw error
    }
  }

  const loadInterestBasedRecommendations = async (interests: string[], limit = 10) => {
    try {
      interestBased.value = await getInterestBasedRecommendations(interests, limit)
    } catch (error) {
      console.error('加载兴趣推荐失败:', error)
      throw error
    }
  }

  const trackRecommendationClick = async (recommendationId: string) => {
    try {
      await recordFeedback(recommendationId, 'click')
    } catch (error) {
      console.error('记录点击反馈失败:', error)
    }
  }

  const trackRecommendationLike = async (recommendationId: string) => {
    try {
      await recordFeedback(recommendationId, 'like')
    } catch (error) {
      console.error('记录喜欢反馈失败:', error)
    }
  }

  const trackRecommendationDislike = async (recommendationId: string) => {
    try {
      await recordFeedback(recommendationId, 'dislike')
    } catch (error) {
      console.error('记录不喜欢反馈失败:', error)
    }
  }

  const clearAll = () => {
    personalized.value = []
    hotActivities.value = []
    popularUsers.value = []
    popularGroups.value = []
    locationBased.value = []
    interestBased.value = []
    lastUpdated.value = null
  }

  return {
    // State
    personalized,
    hotActivities,
    popularUsers,
    popularGroups,
    locationBased,
    interestBased,
    isLoading,
    lastUpdated,

    // Getters
    allRecommendations,
    hasRecommendations,
    shouldRefresh,

    // Actions
    loadAllRecommendations,
    loadPersonalizedRecommendations,
    loadHotActivities,
    loadPopularUsers,
    loadPopularGroups,
    loadLocationBasedRecommendations,
    loadInterestBasedRecommendations,
    trackRecommendationClick,
    trackRecommendationLike,
    trackRecommendationDislike,
    clearAll
  }
})