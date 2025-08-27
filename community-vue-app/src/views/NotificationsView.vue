<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  NLayout, NLayoutHeader, NLayoutContent,
  NList, NListItem, NThing, NTag, NButton,
  NSpace, NSpin, NEmpty, NTabs, NTabPane,
  NText, NIcon, NModal
} from 'naive-ui'
import { 
  BellOutlined, DeleteOutlined, CheckCircleOutlined,
  EyeOutlined, FilterOutlined 
} from '@vicons/antd'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Notification } from '@/types'

const notificationStore = useNotificationStore()
const activeTab = ref('all')
const isLoading = ref(false)
const showDeleteModal = ref(false)
const selectedNotification = ref<Notification | null>(null)

const filteredNotifications = computed(() => {
  switch (activeTab.value) {
    case 'unread':
      return notificationStore.notifications.filter(n => !n.isRead)
    case 'system':
      return notificationStore.notifications.filter(n => n.type === 'system')
    case 'activity':
      return notificationStore.notifications.filter(n => n.type === 'activity')
    case 'social':
      return notificationStore.notifications.filter(n => n.type === 'social')
    case 'payment':
      return notificationStore.notifications.filter(n => n.type === 'payment')
    default:
      return notificationStore.notifications
  }
})

const loadNotifications = async () => {
  isLoading.value = true
  try {
    await notificationStore.loadNotifications({
      page: 1,
      size: 50
    })
  } catch (error) {
    console.error('加载通知失败:', error)
  } finally {
    isLoading.value = false
  }
}

const handleMarkAsRead = async (notification: Notification) => {
  try {
    await notificationStore.markAsRead(notification.id)
  } catch (error) {
    console.error('标记已读失败:', error)
  }
}

const handleDelete = async (notification: Notification) => {
  selectedNotification.value = notification
  showDeleteModal.value = true
}

const confirmDelete = async () => {
  if (!selectedNotification.value) return
  
  try {
    await notificationStore.deleteNotification(selectedNotification.value.id)
    showDeleteModal.value = false
    selectedNotification.value = null
  } catch (error) {
    console.error('删除通知失败:', error)
  }
}

const markAllAsRead = async () => {
  try {
    await notificationStore.markAllAsRead()
  } catch (error) {
    console.error('标记全部已读失败:', error)
  }
}

const deleteAllNotifications = async () => {
  try {
    await notificationStore.deleteAllNotifications()
  } catch (error) {
    console.error('删除全部通知失败:', error)
  }
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'system':
      return BellOutlined
    case 'activity':
      return EyeOutlined
    case 'social':
      return CheckCircleOutlined
    case 'payment':
      return CheckCircleOutlined
    default:
      return BellOutlined
  }
}

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'system':
      return 'primary'
    case 'activity':
      return 'success'
    case 'social':
      return 'info'
    case 'payment':
      return 'warning'
    default:
      return 'default'
  }
}

onMounted(() => {
  loadNotifications()
})
</script>

<template>
  <NLayout class="min-h-screen">
    <NLayoutHeader class="bg-white shadow-sm px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <NIcon :component="BellOutlined" size="24" class="text-primary" />
          <h1 class="text-2xl font-bold text-gray-900">通知中心</h1>
        </div>
        
        <NSpace>
          <NButton
            v-if="notificationStore.hasUnread"
            @click="markAllAsRead"
          >
            <template #icon>
              <NIcon :component="CheckCircleOutlined" />
            </template>
            全部已读
          </NButton>
          
          <NButton
            type="error"
            @click="deleteAllNotifications"
            :disabled="notificationStore.notifications.length === 0"
          >
            <template #icon>
              <NIcon :component="DeleteOutlined" />
            </template>
            清空全部
          </NButton>
        </NSpace>
      </div>
    </NLayoutHeader>

    <NLayoutContent class="bg-gray-50 p-6">
      <div class="max-w-4xl mx-auto">
        <!-- 标签页 -->
        <NTabs v-model:value="activeTab" type="line">
          <NTabPane name="all" tab="全部">
            <template #tab>
              <div class="flex items-center space-x-1">
                <span>全部</span>
                <NBadge
                  :value="notificationStore.notifications.length"
                  :max="99"
                  type="default"
                  size="small"
                />
              </div>
            </template>
          </NTabPane>
          
          <NTabPane name="unread" tab="未读">
            <template #tab>
              <div class="flex items-center space-x-1">
                <span>未读</span>
                <NBadge
                  :value="notificationStore.unreadCount"
                  :max="99"
                  type="error"
                  size="small"
                />
              </div>
            </template>
          </NTabPane>
          
          <NTabPane name="system" tab="系统">
            <template #tab>
              <div class="flex items-center space-x-1">
                <span>系统</span>
                <NBadge
                  :value="notificationStore.notifications.filter(n => n.type === 'system').length"
                  :max="99"
                  type="info"
                  size="small"
                />
              </div>
            </template>
          </NTabPane>
          
          <NTabPane name="activity" tab="活动">
            <template #tab>
              <div class="flex items-center space-x-1">
                <span>活动</span>
                <NBadge
                  :value="notificationStore.notifications.filter(n => n.type === 'activity').length"
                  :max="99"
                  type="success"
                  size="small"
                />
              </div>
            </template>
          </NTabPane>
          
          <NTabPane name="social" tab="社交">
            <template #tab>
              <div class="flex items-center space-x-1">
                <span>社交</span>
                <NBadge
                  :value="notificationStore.notifications.filter(n => n.type === 'social').length"
                  :max="99"
                  type="warning"
                  size="small"
                />
              </div>
            </template>
          </NTabPane>
        </NTabs>

        <!-- 通知列表 -->
        <div class="mt-6">
          <NSpin v-if="isLoading" size="large" class="w-full py-8" />
          
          <NEmpty
            v-else-if="filteredNotifications.length === 0"
            description="暂无通知"
            class="py-20"
          />
          
          <NList v-else class="bg-white rounded-lg shadow">
            <NListItem
              v-for="notification in filteredNotifications"
              :key="notification.id"
            >
              <NThing
                :title="notification.title"
                :description="notification.content"
                :content-style="{ marginTop: '8px' }"
              >
                <template #avatar>
                  <NIcon
                    :component="getNotificationIcon(notification.type)"
                    :size="24"
                    :class="`text-${getNotificationColor(notification.type)}-500`"
                  />
                </template>
                
                <template #footer>
                  <NSpace>
                    <NTag
                      :type="getNotificationColor(notification.type)"
                      size="small"
                    >
                      {{ notification.type === 'system' ? '系统' : 
                         notification.type === 'activity' ? '活动' :
                         notification.type === 'social' ? '社交' : '支付' }}
                    </NTag>
                    
                    <NTag
                      v-if="!notification.isRead"
                      type="error"
                      size="small"
                    >
                      未读
                    </NTag>
                    
                    <NText class="text-gray-500 text-sm">
                      {{ new Date(notification.createdAt).toLocaleString() }}
                    </NText>
                  </NSpace>
                </template>
              </NThing>
              
              <template #suffix>
                <NSpace>
                  <NButton
                    v-if="!notification.isRead"
                    size="small"
                    @click="handleMarkAsRead(notification)"
                  >
                    标记已读
                  </NButton>
                  
                  <NButton
                    size="small"
                    type="error"
                    @click="handleDelete(notification)"
                  >
                    <template #icon>
                      <NIcon :component="DeleteOutlined" />
                    </template>
                    删除
                  </NButton>
                </NSpace>
              </template>
            </NListItem>
          </NList>
        </div>
      </div>
    </NLayoutContent>
  </NLayout>

  <!-- 删除确认模态框 -->
  <NModal v-model:show="showDeleteModal" preset="dialog" title="删除通知">
    <div class="text-center py-4">
      <p>确定要删除这条通知吗？此操作不可恢复。</p>
    </div>
    
    <template #action>
      <NSpace class="justify-center">
        <NButton @click="showDeleteModal = false">取消</NButton>
        <NButton type="error" @click="confirmDelete">确认删除</NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped>
.min-h-screen {
  min-height: 100vh;
}
</style>