<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { NList, NListItem, NThing, NRate, NTag, NButton, NSpace, NSpin, NEmpty, NImage } from 'naive-ui'
import { UserOutlined, LikeOutlined, CommentOutlined } from '@vicons/antd'
import { activityService } from '@/services/activityService'

interface Props {
  activityId?: string
  showUser?: boolean
  limit?: number
}

const props = withDefaults(defineProps<Props>(), {
  showUser: true,
  limit: 10
})

const reviews = ref<any[]>([])
const isLoading = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)

const displayedReviews = computed(() => {
  return props.limit ? reviews.value.slice(0, props.limit) : reviews.value
})

const loadReviews = async (page = 1) => {
  if (!props.activityId) return
  
  isLoading.value = true
  try {
    const response = await activityService.getActivityReviews(props.activityId, {
      page,
      size: 10,
      sort: 'latest'
    })
    
    if (page === 1) {
      reviews.value = response.items
    } else {
      reviews.value = [...reviews.value, ...response.items]
    }
    
    hasMore.value = response.items.length === 10
    currentPage.value = page
  } catch (error) {
    console.error('加载评价失败:', error)
  } finally {
    isLoading.value = false
  }
}

const loadMore = () => {
  if (hasMore.value && !isLoading.value) {
    loadReviews(currentPage.value + 1)
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(() => {
  if (props.activityId) {
    loadReviews()
  }
})

defineExpose({
  refresh: () => loadReviews(1)
})
</script>

<template>
  <div class="review-list">
    <!-- 评价列表 -->
    <NSpin v-if="isLoading && reviews.length === 0" size="large" class="w-full py-8" />
    
    <NEmpty
      v-else-if="reviews.length === 0"
      description="暂无评价"
      class="py-12"
    />
    
    <NList v-else class="bg-white rounded-lg shadow">
      <NListItem
        v-for="review in displayedReviews"
        :key="review.id"
        class="border-b border-gray-100 last:border-b-0"
      >
        <NThing>
          <!-- 用户信息和评分 -->
          <template #avatar>
            <div class="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <NIcon :component="UserOutlined" size="20" class="text-gray-500" />
            </div>
          </template>
          
          <template #header>
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-3">
                <span class="font-medium text-gray-900">
                  {{ review.user?.nickname || '匿名用户' }}
                </span>
                <NTag v-if="review.user?.isOrganizer" type="success" size="small">
                  组织者
                </NTag>
              </div>
              <span class="text-sm text-gray-500">
                {{ formatDate(review.createdAt) }}
              </span>
            </div>
          </template>
          
          <!-- 评分 -->
          <div class="mb-2">
            <NRate :value="review.rating" readonly size="small" />
            <span class="ml-2 text-sm text-gray-500">{{ review.rating }}.0</span>
          </div>
          
          <!-- 评价内容 -->
          <p class="text-gray-800 leading-relaxed">
            {{ review.comment }}
          </p>
          
          <!-- 图片 -->
          <div v-if="review.images && review.images.length > 0" class="mt-3 grid grid-cols-3 gap-2">
            <NImage
              v-for="(image, index) in review.images"
              :key="index"
              :src="image"
              width="80"
              height="80"
              class="rounded object-cover cursor-pointer"
              preview-disabled
            />
          </div>
          
          <!-- 操作按钮 -->
          <template #footer>
            <NSpace>
              <NButton size="tiny" text>
                <template #icon>
                  <NIcon :component="LikeOutlined" />
                </template>
                {{ review.likeCount || 0 }}
              </NButton>
              
              <NButton size="tiny" text>
                <template #icon>
                  <NIcon :component="CommentOutlined" />
                </template>
                回复
              </NButton>
            </NSpace>
          </template>
        </NThing>
      </NListItem>
    </NList>
    
    <!-- 加载更多 -->
    <div v-if="hasMore && !limit" class="mt-4 text-center">
      <NButton @click="loadMore" :loading="isLoading">
        加载更多
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.review-list {
  max-width: 800px;
}

:deep(.n-list-item) {
  padding: 16px;
}

:deep(.n-thing) {
  width: 100%;
}
</style>