<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { 
  NSpin, NAlert, NButton, NTag, NCard, NSpace, NModal, NImage,
  NDescriptions, NDescriptionsItem, NStatistic, NProgress, NAvatar,
  useMessage
} from 'naive-ui'
import { 
  EnvironmentOutlined, CalendarOutlined, UserOutlined, 
  DollarOutlined, TeamOutlined, ClockCircleOutlined 
} from '@vicons/antd'
import ActivityRegister from '@/components/activity/ActivityRegister.vue'
import { useActivityStore } from '@/stores/activityStore'
import { useAuthStore } from '@/stores/authStore'
import type { Activity } from '@/types'

const route = useRoute()
const router = useRouter()
const activityStore = useActivityStore()
const authStore = useAuthStore()
const message = useMessage()

const activityId = route.params.id as string
const activity = ref<Activity | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const showRegisterModal = ref(false)
const relatedActivities = ref<Activity[]>([])

const isParticipant = computed(() => {
  if (!activity.value || !authStore.user) return false
  return activity.value.participants?.some(p => p.id === authStore.user?.id)
})

const remainingSpots = computed(() => {
  if (!activity.value) return 0
  return (activity.value.maxParticipants || 0) - activity.value.participantCount
})

const registrationProgress = computed(() => {
  if (!activity.value) return 0
  return (activity.value.participantCount / (activity.value.maxParticipants || 1)) * 100
})

const activityStatus = computed<'upcoming'|'ongoing'|'completed'|'cancelled'|'unknown'>(() => {
  if (!activity.value) return 'unknown'
  
  const now = new Date()
  const startTime = new Date(activity.value.startTime)
  const endTime = new Date(activity.value.endTime)
  
  if (activity.value.status === 'cancelled') return 'cancelled'
  if (now < startTime) return 'upcoming'
  if (now >= startTime && now <= endTime) return 'ongoing'
  if (now > endTime) return 'completed'
  return 'unknown'
})

const statusConfig: Record<string, { type: string, text: string, icon: any }> = {
  upcoming: { type: 'info', text: '未开始', icon: ClockCircleOutlined },
  ongoing: { type: 'success', text: '进行中', icon: ClockCircleOutlined },
  completed: { type: 'default', text: '已结束', icon: ClockCircleOutlined },
  cancelled: { type: 'error', text: '已取消', icon: ClockCircleOutlined },
  unknown: { type: 'default', text: '未知', icon: ClockCircleOutlined }
}

const displayStatus = computed(() => {
  if (!activity.value) return ''
  
  if (activity.value.status === 'cancelled') return '已取消'
  if (activityStatus.value === 'upcoming') return '未开始'
  if (activityStatus.value === 'ongoing') return '进行中'
  if (activityStatus.value === 'completed') return '已结束'
  return activity.value.status
})

const canRegister = computed(() => {
  if (!activity.value || !authStore.isLoggedIn) return false
  return activityStatus.value === 'upcoming' && 
         activity.value.status !== 'cancelled' &&
         remainingSpots.value > 0
})

onMounted(async () => {
  await loadActivityDetail()
  await loadRelatedActivities()
})

const loadActivityDetail = async () => {
  try {
    loading.value = true
    activity.value = await activityStore.getActivityDetail(activityId)
  } catch (err) {
    error.value = '获取活动详情失败'
    console.error('Error loading activity detail:', err)
  } finally {
    loading.value = false
  }
}

const loadRelatedActivities = async () => {
  try {
    if (activity.value) {
      relatedActivities.value = await activityStore.getRelatedActivities(activity.value.category || '', activityId)
    }
  } catch (err) {
    console.error('Error loading related activities:', err)
  }
}

const handleRegister = () => {
  if (!authStore.isLoggedIn) {
    router.push('/login?redirect=' + encodeURIComponent(route.fullPath))
    return
  }
  showRegisterModal.value = true
}

const handleRegisterSuccess = () => {
  showRegisterModal.value = false
  loadActivityDetail() // 刷新活动详情
}

const handleShare = async () => {
  if (navigator.share) {
    try {
      await navigator.share({
        title: activity.value?.title,
        text: activity.value?.description,
        url: window.location.href
      })
    } catch (err) {
      console.log('Share cancelled')
    }
  } else {
    // 备用分享方式
    navigator.clipboard.writeText(window.location.href)
    message.success('链接已复制到剪贴板')
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatPrice = (price: number) => {
  return price === 0 ? '免费' : `¥${price}`
}
</script>

<template>
  <div class="activity-detail-container">
    <NSpin :show="loading">
      <NAlert v-if="error" type="error" :title="error" class="mb-4" />
      
      <template v-if="activity">
        <div class="activity-header">
          <h1 class="text-3xl font-bold">{{ activity.title }}</h1>
          <NSpace class="mt-2">
            <NTag type="primary">{{ activity.category }}</NTag>
            <NTag :type="statusConfig[activityStatus].type as any">
              {{ displayStatus }}
            </NTag>
          </NSpace>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
          <!-- 活动图片 -->
          <div>
            <img 
              :src="activity.image" 
              :alt="activity.title"
              class="w-full h-64 object-cover rounded-lg"
            />
          </div>

          <!-- 活动信息 -->
          <div>
            <NCard title="活动信息">
              <div class="space-y-4">
                <div>
                  <strong>时间:</strong> 
                  {{ new Date(activity.startTime).toLocaleString() }}
                </div>
                <div>
                  <strong>地点:</strong> {{ activity.location }}
                </div>
                <div>
                  <strong>人数:</strong> 
                  {{ activity.participantCount }}/{{ activity.maxParticipants || '无限制' }}
                </div>
                <div class="text-2xl font-bold text-primary">
                  ¥{{ activity.price }}
                  <span v-if="activity.originalPrice && activity.price && activity.originalPrice > activity.price" class="text-gray-400 text-sm line-through ml-2">
                    ¥{{ activity.originalPrice }}
                  </span>
                </div>
                <NButton 
                  type="primary" 
                  size="large" 
                  :disabled="!canRegister"
                  @click="handleRegister"
                  class="w-full"
                >
                  {{ canRegister ? '立即预约' : displayStatus }}
                </NButton>
              </div>
            </NCard>
          </div>
        </div>

        <!-- 活动描述 -->
        <NCard title="活动详情" class="mt-6">
          <p>{{ activity.description }}</p>
        </NCard>

        <!-- 组织者信息 -->
        <NCard title="组织者" class="mt-6">
          <div class="flex items-center space-x-3">
            <img 
              :src="activity.organizer?.avatar || ''"
              :alt="activity.organizer?.name || ''"
              class="w-12 h-12 rounded-full"
            />
            <div>
              <div class="font-semibold">{{ activity.organizer?.name || '组织者' }}</div>
              <div class="text-gray-500 text-sm">活动组织者</div>
            </div>
          </div>
        </NCard>
      </template>
    </NSpin>
  </div>
</template>

<style scoped>
.activity-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.activity-header {
  text-align: center;
  margin-bottom: 20px;
}
</style>