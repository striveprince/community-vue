import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ChatMessage } from '@/types'
import { chatService } from '@/services/chatService'
import { useAuthStore } from './authStore'

export const useChatStore = defineStore('chat', () => {
  // 状态
  const authStore = useAuthStore()
  const messages = ref<ChatMessage[]>([])
  const currentConversation = ref<{
    type: 'private' | 'group'
    id: string
    name: string
    avatar?: string
  } | null>(null)
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)
  const isConnected = ref<boolean>(false)

  // WebSocket连接
  let ws: WebSocket | null = null
  let reconnectAttempts = 0
  const maxReconnectAttempts = 5
  const reconnectDelay = 3000

  // 计算属性
  const unreadCount = computed(() => messages.value.filter(msg => !msg.read).length)

  // Actions
  const connectWebSocket = (token: string) => {
    try {
      const wsUrl = `ws://localhost:3000/chat?token=${token}`
      ws = new WebSocket(wsUrl)
      reconnectAttempts = 0

      ws.onopen = () => {
        isConnected.value = true
        reconnectAttempts = 0
        console.log('WebSocket连接已建立')
        
        // 发送连接确认
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'connection_established',
            userId: authStore.userInfo?.id
          }))
        }
      }

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          handleIncomingMessage(message)
        } catch (err) {
          console.error('解析消息失败:', err)
        }
      }

      ws.onerror = (error) => {
        console.error('WebSocket错误:', error)
        isConnected.value = false
      }

      ws.onclose = (event) => {
        isConnected.value = false
        console.log('WebSocket连接已关闭', event.code, event.reason)
        
        // 自动重连逻辑
        if (reconnectAttempts < maxReconnectAttempts) {
          setTimeout(() => {
            reconnectAttempts++
            console.log(`尝试第 ${reconnectAttempts} 次重连...`)
            connectWebSocket(token)
          }, reconnectDelay)
        }
      }
    } catch (err) {
      console.error('建立WebSocket连接失败:', err)
    }
  }

  const disconnectWebSocket = () => {
    if (ws) {
      ws.close()
      ws = null
    }
    isConnected.value = false
  }

  const handleIncomingMessage = (messageData: any) => {
    try {
      if (messageData.type === 'message') {
        const message: ChatMessage = {
          id: messageData.id || Date.now().toString(),
          senderId: messageData.senderId,
        receiverId: messageData.receiverId || 'temp-receiver',
          groupId: messageData.groupId,
          content: messageData.content,
          contentType: messageData.contentType || 'text',
          extraData: messageData.extraData,
          createdAt: messageData.createdAt || new Date().toISOString(),
          read: messageData.read || false,
          sender: messageData.sender
        }
        
        // 添加到消息列表
        messages.value.push(message)
        
        // 如果当前正在这个会话中，标记为已读
        if (currentConversation.value && 
            ((message.receiverId && message.receiverId === currentConversation.value.id) ||
             (message.groupId && message.groupId === currentConversation.value.id))) {
          markAsRead(message.id)
        }
      } else if (messageData.type === 'typing') {
        // 处理输入状态
        console.log('用户正在输入:', messageData)
      } else if (messageData.type === 'read_receipt') {
        // 处理已读回执
        const message = messages.value.find(msg => msg.id === messageData.messageId)
        if (message) {
          message.read = true
        }
      }
    } catch (err) {
      console.error('处理消息失败:', err)
    }
  }

  const sendMessage = async (content: string, receiverId?: string, groupId?: string) => {
    if (!content.trim()) return

    try {
      const messageData = {
        content: content.trim(),
        contentType: 'text' as const,
        receiverId: receiverId || 'temp-receiver',
        groupId
      }

      // 先本地显示消息（乐观更新）
      const tempMessage: ChatMessage = {
        id: Date.now().toString(),
        senderId: 'current-user', // 临时ID，等待服务器返回真实ID
        receiverId: receiverId || 'temp-receiver',
        groupId,
        content: content.trim(),
        contentType: 'text',
        createdAt: new Date().toISOString(),
        read: true
      }
      messages.value.push(tempMessage)

      // 发送到服务器
      const response = await chatService.sendMessage({
        ...messageData,
        type: 'text'
      })
      
      // 用服务器返回的消息替换临时消息
      const index = messages.value.findIndex(msg => msg.id === tempMessage.id)
      if (index !== -1) {
        messages.value[index] = response
      } else {
        messages.value.push(response)
      }

      // 同时通过WebSocket发送（如果连接正常）
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'message',
          data: messageData
        }))
      }

      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '发送消息失败'
      
      // 移除失败的临时消息
      messages.value = messages.value.filter(msg => msg.id !== Date.now().toString())
      throw err
    }
  }

  const loadMessages = async (params?: {
    receiverId?: string
    groupId?: string
    page?: number
    size?: number
  }) => {
    isLoading.value = true
    error.value = null
    
    try {
      const chatId = currentConversation.value?.id || ''
      const response = await chatService.getMessageHistory(chatId, params || {})
      messages.value = response.items
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : '加载消息失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const markAsRead = async (messageId: string) => {
    try {
      // 更新本地状态
      const message = messages.value.find(msg => msg.id === messageId)
      if (message) {
        message.read = true
      }
      
      // 通知服务器（可选）
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type: 'read_receipt',
          messageId
        }))
      }
    } catch (err) {
      console.error('标记已读失败:', err)
    }
  }

  const clearMessages = () => {
    messages.value = []
  }

  const setCurrentConversation = (conversation: {
    type: 'private' | 'group'
    id: string
    name: string
    avatar?: string
  } | null) => {
    currentConversation.value = conversation
    if (conversation) {
      // 切换到新会话时加载消息
      loadMessages(
        conversation.type === 'private' 
          ? { receiverId: conversation.id }
          : { groupId: conversation.id }
      )
    } else {
      clearMessages()
    }
  }

  const clearError = () => {
    error.value = null
  }

  return {
    // State
    messages,
    currentConversation,
    isLoading,
    error,
    isConnected,
    
    // Getters
    unreadCount,
    
    // Actions
    connectWebSocket,
    disconnectWebSocket,
    sendMessage,
    loadMessages,
    markAsRead,
    clearMessages,
    setCurrentConversation,
    clearError
  }
})