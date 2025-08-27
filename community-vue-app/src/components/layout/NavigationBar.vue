<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpace, NImage } from 'naive-ui'
import { useAuthStore } from '@/stores/authStore'
import NotificationBell from '@/components/notification/NotificationBell.vue'

const router = useRouter()
const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isLoggedIn)

const handleLogout = () => {
  authStore.logout()
  router.push({ name: 'home' })
}
</script>

<template>
  <nav class="bg-white shadow-sm px-6 py-4">
    <div class="flex items-center justify-between">
      <!-- Logo -->
      <div class="flex items-center space-x-4">
        <NImage
          src="/logo.png"
          width="40"
          height="40"
          class="cursor-pointer"
          @click="router.push({ name: 'home' })"
        />
        <h1 class="text-xl font-bold text-primary cursor-pointer" @click="router.push({ name: 'home' })">
          活动社区
        </h1>
      </div>

      <!-- Navigation Links -->
      <div class="flex items-center space-x-4">
        <NButton text @click="router.push({ name: 'home' })">
          首页
        </NButton>
        <NButton text @click="router.push({ name: 'activities' })">
          活动
        </NButton>
        
        <!-- Auth Buttons -->
        <NSpace>
          <NButton
            v-if="!isLoggedIn"
            text
            @click="router.push({ name: 'login' })"
          >
            登录
          </NButton>
          <NButton
            v-if="!isLoggedIn"
            text
            @click="router.push({ name: 'register' })"
          >
            注册
          </NButton>
          
          <!-- 通知铃铛 -->
          <NotificationBell v-if="isLoggedIn" />
          
          <NButton
            v-if="isLoggedIn"
            text
            @click="router.push({ name: 'profile' })"
            class="mr-2"
          >
            个人中心
          </NButton>
          <NButton
            v-if="isLoggedIn"
            text
            @click="handleLogout"
          >
            退出
          </NButton>
        </NSpace>
      </div>
    </div>
  </nav>
</template>

<style scoped>
nav {
  border-bottom: 1px solid #e5e7eb;
}
</style>