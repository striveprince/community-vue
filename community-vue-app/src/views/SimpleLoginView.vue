<template>
  <div style="padding: 2rem; text-align: center;">
    <h1>简化登录页面</h1>
    <p>仅用于测试基本功能</p>
    <input v-model="username" placeholder="用户名" style="margin: 0.5rem; padding: 0.5rem;">
    <button @click="login" style="margin: 0.5rem; padding: 0.5rem;">登录</button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const username = ref('')
const login = () => alert(`尝试登录: ${username.value}`)
</script>