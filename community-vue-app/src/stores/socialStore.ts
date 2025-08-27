import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useSessionStore } from './sessionStore'
import type { FollowRelation, FriendRequest, Friend } from '@/types'
import { socialService } from '@/services/socialService'

export const useSocialStore = defineStore('social', () => {
  // 状态
  const followingList = ref<FollowRelation[]>([])
  const followersList = ref<FollowRelation[]>([])
  const friendRequests = ref<FriendRequest[]>([])
  const friendsList = ref<Friend[]>([])
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  // 计算属性
  const followingCount = computed(() => followingList.value.length)
  const followersCount = computed(() => followersList.value.length)
  const friendRequestsCount = computed(() => friendRequests.value.length)
  const friendsCount = computed(() => friendsList.value.length)

  // Actions
  const followUser = async (userId: string) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await socialService.followUser(userId)
      // 添加到关注列表
      followingList.value.push(response)
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '关注失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const unfollowUser = async (userId: string) => {
    isLoading.value = true
    error.value = null
    
    try {
      await socialService.unfollowUser(userId)
      // 从关注列表中移除
      followingList.value = followingList.value.filter(
        item => item.followingId !== userId
      )
    } catch (err) {
      error.value = err instanceof Error ? err.message : '取消关注失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const loadFollowingList = async (params?: {
    page?: number
    size?: number
    userId?: string
  }) => {
    isLoading.value = true
    error.value = null
    
    try {
      const userId = useSessionStore().userId
      const response = await socialService.getFollowingList(userId, params)
      followingList.value = response.items
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取关注列表失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const loadFollowersList = async (params?: {
    page?: number
    size?: number
    userId?: string
  }) => {
    isLoading.value = true
    error.value = null
    
    try {
      const userId = useSessionStore().userId
      const response = await socialService.getFollowersList(userId, params)
      followersList.value = response.items
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取粉丝列表失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const checkFollowStatus = async (userId: string) => {
    try {
      const response = await socialService.checkFollowingStatus(userId)
      return response
    } catch (err) {
      console.error('检查关注状态失败:', err)
      return false
    }
  }

  const sendFriendRequest = async (receiverId: string, remark?: string) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await socialService.sendFriendRequest(receiverId, remark)
      friendRequests.value.push(response)
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '发送好友请求失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const handleFriendRequest = async (requestId: string, action: 'accept' | 'reject') => {
    isLoading.value = true
    error.value = null
    
    try {
      if (action === 'accept') {
        await socialService.acceptFriendRequest(requestId)
      } else {
        await socialService.rejectFriendRequest(requestId)
      }
      
      // 更新请求状态
      const request = friendRequests.value.find(r => r.id === requestId)
      if (request) {
        request.status = action === 'accept' ? 'accepted' : 'rejected'
      }
      
      // 如果接受，添加到好友列表
      if (action === 'accept' && request) {
        friendsList.value.push({
          userId: request.senderId,
          nickname: '', // 需要从其他地方获取
          avatar: '',
          remark: request.remark || '',
          tags: [],
          becomeFriendAt: new Date().toISOString()
        })
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '处理好友请求失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const loadFriendRequests = async (params?: {
    page?: number
    size?: number
    status?: 'pending' | 'accepted' | 'rejected'
  }) => {
    isLoading.value = true
    error.value = null
    
    try {
      const response = await socialService.getFriendRequests(params || {})
      friendRequests.value = response.items
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取好友请求失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const loadFriendsList = async (params?: {
    page?: number
    size?: number
  }) => {
    isLoading.value = true
    error.value = null
    
    try {
      const userId = useSessionStore().userId
      const response = await socialService.getFriendsList(userId, params)
      friendsList.value = response.items
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取好友列表失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const deleteFriend = async (friendId: string) => {
    isLoading.value = true
    error.value = null
    
    try {
      await socialService.removeFriend(friendId)
      // 从好友列表中移除
      friendsList.value = friendsList.value.filter(
        friend => friend.userId !== friendId
      )
    } catch (err) {
      error.value = err instanceof Error ? err.message : '删除好友失败'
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
    followingList,
    followersList,
    friendRequests,
    friendsList,
    isLoading,
    error,
    
    // Getters
    followingCount,
    followersCount,
    friendRequestsCount,
    friendsCount,
    
    // Actions
    followUser,
    unfollowUser,
    loadFollowingList,
    loadFollowersList,
    checkFollowStatus,
    sendFriendRequest,
    handleFriendRequest,
    loadFriendRequests,
    loadFriendsList,
    deleteFriend,
    clearError
  }
})