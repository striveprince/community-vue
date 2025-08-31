<script setup lang="ts">
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'

const router = useRouter()

onMounted(() => {
  const isLoggedIn = localStorage.getItem('token') !== null
  if (!isLoggedIn) {
    router.replace('/login')
  } else {
    // 登录成功后跳转到活动页面
    router.replace('/activities')
  }
})
</script>

<template>
  <div></div>
</template>
