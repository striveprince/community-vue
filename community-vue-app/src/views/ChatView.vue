<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, nextTick, watch } from 'vue'
import { 
  NLayout, NLayoutSider, NLayoutContent, 
  NList, NListItem, NAvatar, NInput, NButton, 
  NSpin, NEmpty, NText, NTag, NSpace, NIcon,
  NModal, NForm, NFormItem, NSelect
} from 'naive-ui'
import { 
  SendOutlined, UserOutlined, TeamOutlined, 
  PlusOutlined, SearchOutlined 
} from '@vicons/antd'
import { useChatStore } from '@/stores/chatStore'
import { useAuthStore } from '@/stores/authStore'
import { useSocialStore } from '@/stores/socialStore'
import type { ChatMessage } from '@/types'

const chatStore = useChatStore()
const authStore = useAuthStore()
const socialStore = useSocialStore()

const messageInput = ref('')
const messagesEndRef = ref<HTMLDivElement>()
const showCreateGroupModal = ref(false)
const newGroupForm = ref({
  name: '',
  description: '',
  members: [] as string[]
})

// 计算当前会话的消息
const currentMessages = computed(() => {
  return chatStore.messages.filter(msg => 
    chatStore.currentConversation?.type === 'private' 
      ? msg.receiverId === chatStore.currentConversation.id || 
        msg.senderId === chatStore.currentConversation.id
      : msg.groupId === chatStore.currentConversation?.id
  )
})

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    messagesEndRef.value?.scrollIntoView({ behavior: 'smooth' })
  })
}

// 发送消息
const sendMessage = async () => {
  if (!messageInput.value.trim() || !chatStore.currentConversation) return

  try {
    await chatStore.sendMessage(
      messageInput.value,
      chatStore.currentConversation.type === 'private' 
        ? chatStore.currentConversation.id 
        : undefined,
      chatStore.currentConversation.type === 'group' 
        ? chatStore.currentConversation.id 
        : undefined
    )
    messageInput.value = ''
    scrollToBottom()
  } catch (error) {
    console.error('发送消息失败:', error)
  }
}

// 开始私聊
const startPrivateChat = (userId: string, userName: string) => {
  chatStore.setCurrentConversation({
    type: 'private',
    id: userId,
    name: userName
  })
}

// 创建群组
const createGroup = async () => {
  try {
    // 这里应该调用API创建群组
    console.log('创建群组:', newGroupForm.value)
    showCreateGroupModal.value = false
    newGroupForm.value = { name: '', description: '', members: [] }
  } catch (error) {
    console.error('创建群组失败:', error)
  }
}

// 初始化WebSocket连接
onMounted(() => {
  if (authStore.token) {
    chatStore.connectWebSocket(authStore.token)
  }
  
  // 加载好友列表
  socialStore.loadFriendsList()
})

// 清理WebSocket连接
onUnmounted(() => {
  chatStore.disconnectWebSocket()
  chatStore.clearMessages()
  chatStore.setCurrentConversation(null)
})

// 监听消息变化，自动滚动
watch(currentMessages, () => {
  scrollToBottom()
}, { deep: true })
</script>

<template>
  <NLayout class="h-screen">
    <!-- 侧边栏 - 会话列表 -->
    <NLayoutSider
      :width="300"
      :native-scrollbar="false"
      class="bg-gray-50 border-r"
    >
      <div class="p-4 border-b">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-semibold">消息</h2>
          <NButton
            size="small"
            type="primary"
            @click="showCreateGroupModal = true"
          >
            <template #icon>
              <NIcon :component="PlusOutlined" />
            </template>
            建群
          </NButton>
        </div>
        
        <NInput
          placeholder="搜索会话..."
          clearable
        >
          <template #prefix>
            <NIcon :component="SearchOutlined" />
          </template>
        </NInput>
      </div>

      <!-- 好友列表 -->
      <div class="p-4">
        <h3 class="text-sm font-medium text-gray-600 mb-3">好友</h3>
        <NList>
          <NListItem
            v-for="friend in socialStore.friendsList"
            :key="friend.userId"
            clickable
            @click="startPrivateChat(friend.userId, friend.nickname)"
          >
            <div class="flex items-center space-x-3">
              <NAvatar
                :src="friend.avatar"
                :size="40"
                round
              >
                <template #fallback>
                  <NIcon :component="UserOutlined" />
                </template>
              </NAvatar>
              
              <div class="flex-1 min-w-0">
                <NText class="font-medium truncate">
                  {{ friend.remark || friend.nickname }}
                </NText>
                <NText class="text-gray-500 text-sm block truncate">
                  {{ friend.nickname }}
                </NText>
              </div>
              
              <NTag
                v-if="chatStore.unreadCount > 0"
                size="small"
                type="error"
                round
              >
                {{ chatStore.unreadCount }}
              </NTag>
            </div>
          </NListItem>
        </NList>
      </div>

      <!-- 群组列表 -->
      <div class="p-4 border-t">
        <h3 class="text-sm font-medium text-gray-600 mb-3">群组</h3>
        <NEmpty description="暂无群组" />
      </div>
    </NLayoutSider>

    <!-- 主内容区 - 聊天界面 -->
    <NLayoutContent>
      <div v-if="chatStore.currentConversation" class="h-full flex flex-col">
        <!-- 聊天头部 -->
        <div class="p-4 border-b bg-white">
          <div class="flex items-center space-x-3">
            <NAvatar
              :src="chatStore.currentConversation.avatar"
              :size="40"
              round
            >
              <template #fallback>
                <NIcon 
                  :component="chatStore.currentConversation.type === 'private' ? UserOutlined : TeamOutlined" 
                />
              </template>
            </NAvatar>
            
            <div>
              <h3 class="font-semibold">
                {{ chatStore.currentConversation.name }}
              </h3>
              <NText class="text-gray-500 text-sm">
                {{ chatStore.currentConversation.type === 'private' ? '好友' : '群聊' }}
              </NText>
            </div>
          </div>
        </div>

        <!-- 消息区域 -->
        <div class="flex-1 overflow-y-auto p-4 bg-gray-50">
          <NSpin v-if="chatStore.isLoading" size="large" class="w-full py-8" />
          
          <NEmpty
            v-else-if="currentMessages.length === 0"
            description="暂无消息"
            class="py-20"
          />
          
          <div v-else class="space-y-4">
            <div
              v-for="message in currentMessages"
              :key="message.id"
              :class="[
                'flex',
                message.senderId === authStore.userInfo?.id ? 'justify-end' : 'justify-start'
              ]"
            >
              <div
                :class="[
                  'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
                  message.senderId === authStore.userInfo?.id
                    ? 'bg-primary text-white'
                    : 'bg-white border'
                ]"
              >
                <NText
                  :class="message.senderId === authStore.userInfo?.id ? 'text-white' : 'text-gray-900'"
                >
                  {{ message.content }}
                </NText>
                
                <div
                  :class="[
                    'text-xs mt-1',
                    message.senderId === authStore.userInfo?.id ? 'text-blue-100' : 'text-gray-500'
                  ]"
                >
                  {{ new Date(message.createdAt).toLocaleTimeString() }}
                </div>
              </div>
            </div>
          </div>
          
          <div ref="messagesEndRef" />
        </div>

        <!-- 输入区域 -->
        <div class="p-4 border-t bg-white">
          <div class="flex space-x-3">
            <NInput
              v-model:value="messageInput"
              placeholder="输入消息..."
              @keypress.enter="sendMessage"
              :disabled="!chatStore.currentConversation"
            />
            <NButton
              type="primary"
              @click="sendMessage"
              :disabled="!messageInput.trim() || !chatStore.currentConversation"
            >
              <template #icon>
                <NIcon :component="SendOutlined" />
              </template>
              发送
            </NButton>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="h-full flex items-center justify-center bg-gray-50">
        <NEmpty
          description="选择一个会话开始聊天"
          size="large"
        />
      </div>
    </NLayoutContent>
  </NLayout>

  <!-- 创建群组模态框 -->
  <NModal v-model:show="showCreateGroupModal" preset="dialog" title="创建群组">
    <NForm :model="newGroupForm" label-placement="top">
      <NFormItem label="群组名称" required>
        <NInput v-model:value="newGroupForm.name" placeholder="请输入群组名称" />
      </NFormItem>
      
      <NFormItem label="群组描述">
        <NInput
          v-model:value="newGroupForm.description"
          type="textarea"
          placeholder="请输入群组描述"
          :autosize="{ minRows: 2, maxRows: 4 }"
        />
      </NFormItem>
      
      <NFormItem label="选择成员">
        <NSelect
          v-model:value="newGroupForm.members"
          multiple
          filterable
          placeholder="选择群组成员"
          :options="socialStore.friendsList.map(friend => ({
            label: friend.remark || friend.nickname,
            value: friend.userId
          }))"
        />
      </NFormItem>
    </NForm>
    
    <template #action>
      <NSpace>
        <NButton @click="showCreateGroupModal = false">取消</NButton>
        <NButton
          type="primary"
          @click="createGroup"
          :disabled="!newGroupForm.name || newGroupForm.members.length === 0"
        >
          创建
        </NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped>
.h-screen {
  height: 100vh;
}
</style>