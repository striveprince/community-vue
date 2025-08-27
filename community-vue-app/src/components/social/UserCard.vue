<script setup lang="ts">
import { computed } from 'vue'
import { NCard, NAvatar, NButton, NSpace, NText, NTag, NIcon } from 'naive-ui'
import { UserOutlined, PlusOutlined, CheckOutlined, MessageOutlined } from '@vicons/antd'
import { useSocialStore } from '@/stores/socialStore'
import type { User } from '@/types'

interface Props {
  user: User
  showActions?: boolean
  isFollowing?: boolean
  isFriend?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showActions: true,
  isFollowing: false,
  isFriend: false
})

const socialStore = useSocialStore()

const handleFollow = async () => {
  try {
    await socialStore.followUser(props.user.id)
  } catch (error) {
    console.error('关注失败:', error)
  }
}

const handleUnfollow = async () => {
  try {
    await socialStore.unfollowUser(props.user.id)
  } catch (error) {
    console.error('取消关注失败:', error)
  }
}

const handleAddFriend = async () => {
  try {
    await socialStore.sendFriendRequest(props.user.id, '你好，我想添加你为好友')
  } catch (error) {
    console.error('发送好友请求失败:', error)
  }
}

const handleMessage = () => {
  // 跳转到聊天页面
  console.log('开始聊天:', props.user.id)
}
</script>

<template>
  <NCard class="user-card" hoverable>
    <div class="flex items-center space-x-4">
      <!-- 头像 -->
      <NAvatar
        :src="user.avatar"
        :size="60"
        round
      >
        <template #fallback>
          <NIcon :component="UserOutlined" size="24" />
        </template>
      </NAvatar>

      <!-- 用户信息 -->
      <div class="flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-gray-900 truncate">
          {{ user.nickname || user.username }}
        </h3>
        
        <NText class="text-gray-600 text-sm" v-if="user.bio">
          {{ user.bio }}
        </NText>

        <div class="mt-2 flex items-center space-x-2">
          <NTag size="small" type="info">
            @{{ user.username }}
          </NTag>
          
          <NTag v-if="isFriend" size="small" type="success">
            好友
          </NTag>
          
          <NTag v-if="isFollowing" size="small" type="warning">
            已关注
          </NTag>
        </div>
      </div>

      <!-- 操作按钮 -->
      <NSpace v-if="showActions" vertical>
        <NButton
          v-if="!isFollowing"
          size="small"
          type="primary"
          ghost
          @click="handleFollow"
        >
          <template #icon>
            <NIcon :component="PlusOutlined" />
          </template>
          关注
        </NButton>

        <NButton
          v-else
          size="small"
          @click="handleUnfollow"
        >
          <template #icon>
            <NIcon :component="CheckOutlined" />
          </template>
          已关注
        </NButton>

        <NButton
          v-if="!isFriend"
          size="small"
          @click="handleAddFriend"
        >
          添加好友
        </NButton>

        <NButton
          size="small"
          type="primary"
          @click="handleMessage"
        >
          <template #icon>
            <NIcon :component="MessageOutlined" />
          </template>
          聊天
        </NButton>
      </NSpace>
    </div>
  </NCard>
</template>

<style scoped>
.user-card {
  transition: all 0.2s ease;
}

.user-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>