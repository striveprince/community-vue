<script setup lang="ts">
import { NResult, NButton } from 'naive-ui'
import { useRouter } from 'vue-router'

const router = useRouter()

const handleBackHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="not-found-container">
    <NResult
      status="404"
      title="404 页面不存在"
      description="您访问的页面可能已被删除或暂时不可用"
    >
      <template #footer>
        <NButton type="primary" @click="handleBackHome">
          返回首页
        </NButton>
      </template>
    </NResult>
  </div>
</template>

<style scoped>
.not-found-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 20px;
}
</style>