<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { NBadge, NButton, NIcon, NDropdown, NSpin } from 'naive-ui'
import { BellOutlined } from '@vicons/antd'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Notification } from '@/types'

const notificationStore = useNotificationStore()
const showDropdown = ref(false)
const isLoading = ref(false)

const notificationOptions = ref<Array<{ key: string; label: string; suffix: string; props: { onClick: () => Promise<void> } }>>([])

const loadNotifications = async () => {
  isLoading.value = true
  try {
    await notificationStore.loadNotifications({
      page: 1,
      size: 10,
      isRead: false
    })
    
    // 转换为下拉菜单选项
    notificationOptions.value = notificationStore.notifications.map(notification => ({
      key: notification.id,
      label: notification.title,
      suffix: notification.type,
      props: {
        onClick: () => handleNotificationClick(notification)
      }
    }))
  } catch (error) {
    console.error('加载通知失败:', error)
  } finally {
    isLoading.value = false
  }
}

const handleNotificationClick = async (notification: Notification) => {
  try {
    // 标记为已读
    await notificationStore.markAsRead(notification.id)
    
    // 处理通知点击逻辑
    switch (notification.type) {
      case 'activity':
        // 跳转到活动页面
        console.log('跳转到活动:', notification.relatedId)
        break
      case 'social':
        // 跳转到社交页面
        console.log('跳转到社交:', notification.relatedId)
        break
      case 'payment':
        // 跳转到支付页面
        console.log('跳转到支付:', notification.relatedId)
        break
      default:
        // 系统通知
        console.log('系统通知:', notification.content)
    }
    
    showDropdown.value = false
  } catch (error) {
    console.error('处理通知失败:', error)
  }
}

const markAllAsRead = async () => {
  try {
    await notificationStore.markAllAsRead()
    showDropdown.value = false
  } catch (error) {
    console.error('标记全部已读失败:', error)
  }
}

onMounted(() => {
  // 初始加载未读数量
  notificationStore.loadUnreadCount()
})
</script>

<template>
  <NDropdown
    :options="notificationOptions"
    :show="showDropdown"
    @select="showDropdown = false"
    trigger="click"
    placement="bottom-end"
    :style="{ width: '300px', maxHeight: '400px' }"
  >
    <NButton
      text
      @click="showDropdown = !showDropdown"
      @mouseenter="loadNotifications"
    >
      <NBadge
        :value="notificationStore.unreadCount"
        :max="99"
        :show-zero="false"
        type="error"
      >
        <NIcon
          :component="BellOutlined"
          size="20"
          :class="notificationStore.hasUnread ? 'text-blue-500' : 'text-gray-500'"
        />
      </NBadge>
    </NButton>

    <template #header>
      <div class="p-3 border-b">
        <div class="flex items-center justify-between">
          <span class="font-semibold">通知</span>
          <NButton
            v-if="notificationStore.hasUnread"
            size="tiny"
            @click="markAllAsRead"
          >
            全部已读
          </NButton>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="p-2 border-t text-center">
        <NButton
          text
          size="small"
          @click="$router.push({ name: 'notifications' })"
        >
          查看全部
        </NButton>
      </div>
    </template>

    <template #empty>
      <div class="p-4 text-center text-gray-500">
        <NSpin v-if="isLoading" size="small" />
        <span v-else>暂无通知</span>
      </div>
    </template>
  </NDropdown>
</template>

<style scoped>
:deep(.n-dropdown-menu) {
  max-height: 400px;
  overflow-y: auto;
}
</style>