import api from './api'
import type { ChatMessage, ChatGroup, PaginatedResponse, ApiResponse } from '@/types'

export const chatService = {
  // 发送消息
  async sendMessage(messageData: {
    receiverId: string
    content: string
    type: 'text' | 'image' | 'file'
    fileUrl?: string
    fileName?: string
    fileSize?: number
  }): Promise<ChatMessage> {
    try {
      const response = await api.post<ApiResponse<ChatMessage>>('/v1/messages/send', messageData)
      return response.data.data
    } catch (error) {
      console.error('Error sending message:', error)
      throw new Error('发送消息失败')
    }
  },

  // 获取消息历史
  async getMessageHistory(chatId: string, params?: {
    page?: number
    size?: number
    before?: string
  }): Promise<PaginatedResponse<ChatMessage>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<ChatMessage>>>(
        `/v1/messages/history/${chatId}`,
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching message history:', error)
      throw new Error('获取消息历史失败')
    }
  },

  // 获取会话列表
  async getConversations(params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        '/v1/messages/conversations',
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching conversations:', error)
      throw new Error('获取会话列表失败')
    }
  },

  // 创建群组
  async createGroup(groupData: {
    name: string
    description?: string
    avatar?: string
    memberIds: string[]
  }): Promise<ChatGroup> {
    try {
      const response = await api.post<ApiResponse<ChatGroup>>('/v1/groups/create', groupData)
      return response.data.data
    } catch (error) {
      console.error('Error creating group:', error)
      throw new Error('创建群组失败')
    }
  },

  // 获取群组详情
  async getGroupDetail(groupId: string): Promise<any> {
    try {
      const response = await api.get<ApiResponse<any>>(`/v1/groups/${groupId}`)
      return response.data
    } catch (error) {
      console.error('Error fetching group detail:', error)
      throw new Error('获取群组详情失败')
    }
  },

  // 更新群组信息
  async updateGroup(groupId: string, groupData: {
    name?: string
    description?: string
    avatar?: string
  }): Promise<ChatGroup> {
    try {
      const response = await api.put<ApiResponse<ChatGroup>>(`/v1/groups/${groupId}`, groupData)
      return response.data.data
    } catch (error) {
      console.error('Error updating group:', error)
      throw new Error('更新群组信息失败')
    }
  },

  // 解散群组
  async deleteGroup(groupId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/v1/groups/${groupId}`)
    } catch (error) {
      console.error('Error deleting group:', error)
      throw new Error('解散群组失败')
    }
  },

  // 邀请用户加入群组
  async inviteToGroup(groupId: string, userIds: string[]): Promise<void> {
    try {
      await api.post<ApiResponse<void>>(`/v1/groups/${groupId}/invite`, {
        userIds
      })
    } catch (error) {
      console.error('Error inviting to group:', error)
      throw new Error('邀请用户加入群组失败')
    }
  },

  // 从群组中移除用户
  async removeFromGroup(groupId: string, userId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/v1/groups/${groupId}/members/${userId}`)
    } catch (error) {
      console.error('Error removing from group:', error)
      throw new Error('从群组中移除用户失败')
    }
  },

  // 退出群组
  async leaveGroup(groupId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>(`/v1/groups/${groupId}/leave`)
    } catch (error) {
      console.error('Error leaving group:', error)
      throw new Error('退出群组失败')
    }
  },

  // 获取群组成员列表
  async getGroupMembers(groupId: string, params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<any>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<any>>>(
        `/v1/groups/${groupId}/members`,
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching group members:', error)
      throw new Error('获取群组成员列表失败')
    }
  },

  // 设置群管理员
  async setGroupAdmin(groupId: string, userId: string, isAdmin: boolean): Promise<void> {
    try {
      await api.post<ApiResponse<void>>(`/v1/groups/${groupId}/admin`, {
        userId,
        isAdmin
      })
    } catch (error) {
      console.error('Error setting group admin:', error)
      throw new Error('设置群管理员失败')
    }
  },

  // 获取我的群组列表
  async getMyGroups(params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<ChatGroup>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<ChatGroup>>>(
        '/v1/groups/my',
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching my groups:', error)
      throw new Error('获取我的群组列表失败')
    }
  },

  // 搜索群组
  async searchGroups(keyword: string, params?: {
    page?: number
    size?: number
  }): Promise<PaginatedResponse<ChatGroup>> {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<ChatGroup>>>(
        '/v1/groups/search',
        { 
          params: {
            keyword,
            ...params
          }
        }
      )
      return response.data.data
    } catch (error) {
      console.error('Error searching groups:', error)
      throw new Error('搜索群组失败')
    }
  },

  // 撤回消息
  async recallMessage(messageId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>(`/v1/messages/${messageId}/recall`)
    } catch (error) {
      console.error('Error recalling message:', error)
      throw new Error('撤回消息失败')
    }
  },

  // 标记消息为已读
  async markAsRead(messageIds: string[]): Promise<void> {
    try {
      await api.post<ApiResponse<void>>('/v1/messages/mark-read', {
        messageIds
      })
    } catch (error) {
      console.error('Error marking messages as read:', error)
      throw new Error('标记消息为已读失败')
    }
  },

  // 获取未读消息数量
  async getUnreadCount(): Promise<number> {
    try {
      const response = await api.get<ApiResponse<{ count: number }>>('/v1/messages/unread-count')
      return response.data.data.count
    } catch (error) {
      console.error('Error fetching unread count:', error)
      throw new Error('获取未读消息数量失败')
    }
  },

  // 清空会话消息
  async clearConversation(chatId: string): Promise<void> {
    try {
      await api.delete<ApiResponse<void>>(`/v1/messages/conversations/${chatId}`)
    } catch (error) {
      console.error('Error clearing conversation:', error)
      throw new Error('清空会话消息失败')
    }
  },

  // 获取聊天设置
  async getChatSettings(): Promise<any> {
    try {
      const response = await api.get<ApiResponse<any>>('/v1/messages/settings')
      return response.data
    } catch (error) {
      console.error('Error fetching chat settings:', error)
      throw new Error('获取聊天设置失败')
    }
  },

  // 更新聊天设置
  async updateChatSettings(settings: {
    notificationSound?: boolean
    messagePreview?: boolean
    typingIndicator?: boolean
    readReceipts?: boolean
  }): Promise<any> {
    try {
      const response = await api.put<ApiResponse<any>>('/v1/messages/settings', settings)
      return response.data
    } catch (error) {
      console.error('Error updating chat settings:', error)
      throw new Error('更新聊天设置失败')
    }
  },

  // 上传聊天文件
  async uploadFile(file: File): Promise<{
    url: string
    fileName: string
    fileSize: number
    fileType: string
  }> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const response = await api.post<ApiResponse<{
        url: string
        fileName: string
        fileSize: number
        fileType: string
      }>>('/v1/messages/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      return response.data.data
    } catch (error) {
      console.error('Error uploading file:', error)
      throw new Error('上传文件失败')
    }
  }
}