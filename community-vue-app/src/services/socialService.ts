import api from './api'
import type { FollowRelation, FriendRequest, Friend, PaginatedResponse, ApiResponse } from '@/types'

export const socialService = {
  // 关注用户
  async followUser(userId: string): Promise<FollowRelation> {
    try {
      const response = await api.post<ApiResponse<FollowRelation>>('/v1/follows/follow', {
        targetUserId: userId
      })
      return response.data.data
    } catch (error) {
      console.error('Error following user:', error)
      throw new Error('关注用户失败')
    }
  },

  // 取消关注
  async unfollowUser(userId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>('/v1/follows/unfollow', {
        targetUserId: userId
      })
    } catch (error) {
      console.error('Error unfollowing user:', error)
      throw new Error('取消关注失败')
    }
  },

  // 获取关注列表
  async getFollowingList(userId: string, params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<FollowRelation>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<FollowRelation>>>(
        `/v1/follows/following/${userId}`,
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching following list:', error)
      throw new Error('获取关注列表失败')
    }
  },

  // 获取粉丝列表
  async getFollowersList(userId: string, params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<FollowRelation>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<FollowRelation>>>(
        `/v1/follows/followers/${userId}`,
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching followers list:', error)
      throw new Error('获取粉丝列表失败')
    }
  },

  // 检查是否关注
  async checkFollowingStatus(userId: string): Promise<boolean> {
    try {
      const response = await api.get<ApiResponse<{ isFollowing: boolean }>>(
        `/v1/follows/status/${userId}`
      )
      return response.data.data.isFollowing
    } catch (error) {
      console.error('Error checking following status:', error)
      throw new Error('检查关注状态失败')
    }
  },

  // 发送好友请求
  async sendFriendRequest(userId: string, message?: string): Promise<FriendRequest> {
    try {
      const response = await api.post<ApiResponse<FriendRequest>>('/v1/friends/requests/send', {
        targetUserId: userId,
        message
      })
      return response.data.data
    } catch (error) {
      console.error('Error sending friend request:', error)
      throw new Error('发送好友请求失败')
    }
  },

  // 接受好友请求
  async acceptFriendRequest(requestId: string): Promise<Friend> {
    try {
      const response = await api.post<ApiResponse<Friend>>('/v1/friends/requests/accept', {
        requestId
      })
      return response.data.data
    } catch (error) {
      console.error('Error accepting friend request:', error)
      throw new Error('接受好友请求失败')
    }
  },

  // 拒绝好友请求
  async rejectFriendRequest(requestId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>('/v1/friends/requests/reject', {
        requestId
      })
    } catch (error) {
      console.error('Error rejecting friend request:', error)
      throw new Error('拒绝好友请求失败')
    }
  },

  // 取消好友请求
  async cancelFriendRequest(requestId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/v1/friends/requests/${requestId}`)
    } catch (error) {
      console.error('Error canceling friend request:', error)
      throw new Error('取消好友请求失败')
    }
  },

  // 获取好友请求列表
  async getFriendRequests(params?: {
    page?: number
    size?: number
    status?: 'pending' | 'accepted' | 'rejected'
  }): Promise<PaginatedResponse<FriendRequest>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<FriendRequest>>>(
        '/v1/friends/requests',
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching friend requests:', error)
      throw new Error('获取好友请求列表失败')
    }
  },

  // 获取好友列表
  async getFriendsList(userId: string, params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<Friend>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Friend>>>(
        `/v1/friends/list/${userId}`,
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching friends list:', error)
      throw new Error('获取好友列表失败')
    }
  },

  // 删除好友
  async removeFriend(friendId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/v1/friends/${friendId}`)
    } catch (error) {
      console.error('Error removing friend:', error)
      throw new Error('删除好友失败')
    }
  },

  // 搜索用户
  async searchUsers(keyword: string, params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        '/v1/users/search',
        { 
          params: {
            keyword,
            ...params
          }
        }
      )
      return response.data.data
    } catch (error) {
      console.error('Error searching users:', error)
      throw new Error('搜索用户失败')
    }
  },

  // 获取用户资料
  async getUserProfile(userId: string): Promise<any> {
    try {
      const response = await api.get<ApiResponse<any>>(`/v1/users/${userId}/profile`)
      return response.data
    } catch (error) {
      console.error('Error fetching user profile:', error)
      throw new Error('获取用户资料失败')
    }
  },

  // 更新用户资料
  async updateUserProfile(data: {
    nickname?: string
    avatar?: string
    bio?: string
    gender?: string
    birthday?: string
    location?: string
  }): Promise<any> {
    try {
      const response = await api.put<ApiResponse<any>>('/v1/users/profile', data)
      return response.data
    } catch (error) {
      console.error('Error updating user profile:', error)
      throw new Error('更新用户资料失败')
    }
  },

  // 获取用户统计信息
  async getUserStats(userId: string): Promise<{
    followerCount: number
    followingCount: number
    friendCount: number
    activityCount: number
  }> {
    try {
      const response = await api.get<ApiResponse<any>>(`/v1/users/${userId}/stats`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching user stats:', error)
      throw new Error('获取用户统计信息失败')
    }
  },

  // 屏蔽用户
  async blockUser(userId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>('/v1/users/block', {
        targetUserId: userId
      })
    } catch (error) {
      console.error('Error blocking user:', error)
      throw new Error('屏蔽用户失败')
    }
  },

  // 取消屏蔽用户
  async unblockUser(userId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>('/v1/users/unblock', {
        targetUserId: userId
      })
    } catch (error) {
      console.error('Error unblocking user:', error)
      throw new Error('取消屏蔽用户失败')
    }
  },

  // 获取屏蔽列表
  async getBlockedUsers(params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        '/v1/users/blocked',
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching blocked users:', error)
      throw new Error('获取屏蔽列表失败')
    }
  },

  // 举报用户
  async reportUser(userId: string, reason: string, details?: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>('/v1/users/report', {
        targetUserId: userId,
        reason,
        details
      })
    } catch (error) {
      console.error('Error reporting user:', error)
      throw new Error('举报用户失败')
    }
  }
}