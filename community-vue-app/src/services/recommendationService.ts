import api from './api'
import type { Activity, User, Group } from '@/types'

export interface Recommendation {
  id: string
  type: 'activity' | 'user' | 'group'
  score: number
  reason: string
  data: Activity | User | Group
}

export interface RecommendationRequest {
  userId?: string
  limit?: number
  types?: ('activity' | 'user' | 'group')[]
}

/**
 * 获取个性化推荐
 */
export const getPersonalizedRecommendations = async (
  params: RecommendationRequest = {}
): Promise<Recommendation[]> => {
  const response = await api.get('/recommendations/personalized', { params })
  return response.data
}

/**
 * 获取热门活动推荐
 */
export const getHotActivities = async (limit: number = 10): Promise<Activity[]> => {
  const response = await api.get('/recommendations/hot-activities', {
    params: { limit }
  })
  return response.data
}

/**
 * 获取热门用户推荐
 */
export const getPopularUsers = async (limit: number = 10): Promise<User[]> => {
  const response = await api.get('/recommendations/popular-users', {
    params: { limit }
  })
  return response.data
}

/**
 * 获取热门群组推荐
 */
export const getPopularGroups = async (limit: number = 10): Promise<Group[]> => {
  const response = await api.get('/recommendations/popular-groups', {
    params: { limit }
  })
  return response.data
}

/**
 * 获取基于位置的推荐
 */
export const getLocationBasedRecommendations = async (
  latitude: number,
  longitude: number,
  radius: number = 10,
  limit: number = 10
): Promise<Activity[]> => {
  const response = await api.get('/recommendations/location-based', {
    params: { latitude, longitude, radius, limit }
  })
  return response.data
}

/**
 * 获取基于兴趣的推荐
 */
export const getInterestBasedRecommendations = async (
  interests: string[],
  limit: number = 10
): Promise<Recommendation[]> => {
  const response = await api.post('/recommendations/interest-based', {
    interests,
    limit
  })
  return response.data
}

/**
 * 记录用户反馈
 */
export const recordFeedback = async (
  recommendationId: string,
  action: 'click' | 'like' | 'dislike' | 'join' | 'follow',
  value?: number
): Promise<void> => {
  await api.post('/recommendations/feedback', {
    recommendationId,
    action,
    value
  })
}

/**
 * 获取推荐理由
 */
export const getRecommendationReason = async (
  itemId: string,
  type: 'activity' | 'user' | 'group'
): Promise<string> => {
  const response = await api.get('/recommendations/reason', {
    params: { itemId, type }
  })
  return response.data.reason
}

export default {
  getPersonalizedRecommendations,
  getHotActivities,
  getPopularUsers,
  getPopularGroups,
  getLocationBasedRecommendations,
  getInterestBasedRecommendations,
  recordFeedback,
  getRecommendationReason
}