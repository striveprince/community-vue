<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { NList, NListItem, NThing, NTag, NButton, NSpace, NSpin, NEmpty, NIcon } from 'naive-ui'
import { HeartOutlined, EyeOutlined, UserOutlined, TeamOutlined, CalendarOutlined } from '@vicons/antd'
import { useRecommendationStore } from '@/stores/recommendationStore'
import type { Recommendation } from '@/services/recommendationService'
import type { User, Group, Activity } from '@/types'

const recommendationStore = useRecommendationStore()
const isLoading = ref(false)
const activeTab = ref<'all' | 'activities' | 'users' | 'groups'>('all')

const filteredRecommendations = computed(() => {
  if (activeTab.value === 'all') {
    return recommendationStore.allRecommendations
  }
  
  return recommendationStore.allRecommendations.filter(rec => rec.type === activeTab.value.slice(0, -1))
})

const loadRecommendations = async () => {
  isLoading.value = true
  try {
    await recommendationStore.loadAllRecommendations()
  } catch (error) {
    console.error('加载推荐失败:', error)
  } finally {
    isLoading.value = false
  }
}

const handleRecommendationClick = async (recommendation: Recommendation) => {
  try {
    await recommendationStore.trackRecommendationClick(recommendation.id)
    
    // 根据推荐类型处理点击事件
    switch (recommendation.type) {
      case 'activity':
        // 跳转到活动详情
        console.log('跳转到活动:', recommendation.data)
        break
      case 'user':
        // 跳转到用户主页
        console.log('跳转到用户:', recommendation.data)
        break
      case 'group':
        // 跳转到群组页面
        console.log('跳转到群组:', recommendation.data)
        break
    }
  } catch (error) {
    console.error('处理推荐点击失败:', error)
  }
}

const handleLike = async (recommendation: Recommendation) => {
  try {
    await recommendationStore.trackRecommendationLike(recommendation.id)
    // 可以添加UI反馈
  } catch (error) {
    console.error('记录喜欢失败:', error)
  }
}

const getRecommendationIcon = (type: string) => {
  switch (type) {
    case 'activity':
      return CalendarOutlined
    case 'user':
      return UserOutlined
    case 'group':
      return TeamOutlined
    default:
      return EyeOutlined
  }
}

const getRecommendationColor = (type: string) => {
  switch (type) {
    case 'activity':
      return 'success'
    case 'user':
      return 'primary'
    case 'group':
      return 'info'
    default:
      return 'default'
  }
}

onMounted(() => {
  loadRecommendations()
})
</script>

<template>
  <div class="recommendation-list">
    <!-- 标签切换 -->
    <div class="mb-4">
      <NSpace>
        <NButton
          :type="activeTab === 'all' ? 'primary' : 'default'"
          @click="activeTab = 'all'"
        >
          全部推荐
        </NButton>
        <NButton
          :type="activeTab === 'activities' ? 'primary' : 'default'"
          @click="activeTab = 'activities'"
        >
          活动推荐
        </NButton>
        <NButton
          :type="activeTab === 'users' ? 'primary' : 'default'"
          @click="activeTab = 'users'"
        >
          用户推荐
        </NButton>
        <NButton
          :type="activeTab === 'groups' ? 'primary' : 'default'"
          @click="activeTab = 'groups'"
        >
          群组推荐
        </NButton>
      </NSpace>
    </div>

    <!-- 推荐列表 -->
    <NSpin v-if="isLoading" size="large" class="w-full py-8" />
    
    <NEmpty
      v-else-if="filteredRecommendations.length === 0"
      description="暂无推荐内容"
      class="py-12"
    />
    
    <NList v-else class="bg-white rounded-lg shadow">
      <NListItem
        v-for="recommendation in filteredRecommendations"
        :key="recommendation.id"
        class="cursor-pointer hover:bg-gray-50 transition-colors"
        @click="handleRecommendationClick(recommendation)"
      >
        <NThing
        :title="recommendation.type === 'user' ? (recommendation.data as User).nickname : 
               recommendation.type === 'group' ? (recommendation.data as Group).name : 
               (recommendation.data as Activity).title"
          :description="recommendation.reason"
          :content-style="{ marginTop: '8px' }"
        >
          <template #avatar>
            <NIcon
              :component="getRecommendationIcon(recommendation.type)"
              :size="24"
              :class="`text-${getRecommendationColor(recommendation.type)}-500`"
            />
          </template>
          
          <template #footer>
            <NSpace>
              <NTag
                :type="getRecommendationColor(recommendation.type)"
                size="small"
              >
                {{ recommendation.type === 'activity' ? '活动' : 
                   recommendation.type === 'user' ? '用户' : '群组' }}
              </NTag>
              
              <NTag v-if="recommendation.score > 0.8" type="success" size="small">
                高分推荐
              </NTag>
              
              <span class="text-gray-500 text-sm">
                推荐度: {{ (recommendation.score * 100).toFixed(0) }}%
              </span>
            </NSpace>
          </template>
        </NThing>
        
        <template #suffix>
          <NButton
            size="small"
            @click.stop="handleLike(recommendation)"
          >
            <template #icon>
              <NIcon :component="HeartOutlined" />
            </template>
            喜欢
          </NButton>
        </template>
      </NListItem>
    </NList>

    <!-- 刷新按钮 -->
    <div v-if="!isLoading" class="mt-4 text-center">
      <NButton @click="loadRecommendations" :loading="isLoading">
        刷新推荐
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.recommendation-list {
  max-width: 800px;
  margin: 0 auto;
}

:deep(.n-list-item) {
  padding: 16px;
}

:deep(.n-thing) {
  width: 100%;
}
</style>