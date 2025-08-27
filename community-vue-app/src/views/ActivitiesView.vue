<template>
  <div class="container mx-auto px-4 py-8">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold text-gray-900">活动列表</h1>
      <n-button type="primary" @click="showCreateModal = true">
        <template #icon>
          <n-icon>
            <plus-icon />
          </n-icon>
        </template>
        创建活动
      </n-button>
    </div>

    <!-- 筛选条件 -->
    <div class="bg-white rounded-lg shadow p-6 mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <n-input
          v-model:value="filters.keyword"
          placeholder="搜索活动名称"
          clearable
        >
          <template #prefix>
            <n-icon><search-icon /></n-icon>
          </template>
        </n-input>
        
        <n-select
          v-model:value="filters.category"
          :options="categoryOptions"
          placeholder="活动分类"
          clearable
        />
        
        <n-select
          v-model:value="filters.status"
          :options="statusOptions"
          placeholder="活动状态"
          clearable
        />
        
        <n-date-picker
          v-model:value="filters.dateRange"
          type="daterange"
          placeholder="活动日期"
          clearable
        />
      </div>
    </div>

    <!-- 活动列表 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <n-card
        v-for="activity in filteredActivities"
        :key="activity.id"
        class="cursor-pointer hover:shadow-lg transition-shadow"
        @click="$router.push(`/activity/${activity.id}`)"
      >
        <template #cover>
          <img
            :src="activity.coverImage || '/placeholder-activity.jpg'"
            :alt="activity.title"
            class="w-full h-48 object-cover"
          />
        </template>
        
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <n-tag :type="getStatusType(activity.status)" size="small">
              {{ getStatusText(activity.status) }}
            </n-tag>
            <span class="text-sm text-gray-500">
              {{ formatDate(activity.startTime) }}
            </span>
          </div>
          
          <h3 class="text-lg font-semibold text-gray-900 line-clamp-2">
            {{ activity.title }}
          </h3>
          
          <p class="text-gray-600 text-sm line-clamp-3">
            {{ activity.description }}
          </p>
          
          <div class="flex items-center justify-between text-sm text-gray-500">
            <div class="flex items-center">
              <n-icon size="16" class="mr-1">
                <user-icon />
              </n-icon>
              {{ activity.participantCount }}/{{ activity.maxParticipants }}
            </div>
            <div class="flex items-center">
              <n-icon size="16" class="mr-1">
                <location-icon />
              </n-icon>
              {{ activity.location }}
            </div>
          </div>
          
          <div class="flex items-center justify-between">
            <span class="text-primary-600 font-semibold">
              ¥{{ activity.price }}
            </span>
            <n-button size="small" type="primary" @click.stop="handleRegister(activity)">
              立即报名
            </n-button>
          </div>
        </div>
      </n-card>
    </div>

    <!-- 分页 -->
    <div class="mt-8 flex justify-center">
      <n-pagination
        v-model:page="pagination.current"
        :page-count="pagination.total"
        :page-size="pagination.pageSize"
        show-size-picker
        :page-sizes="[12, 24, 48]"
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </div>

    <!-- 创建活动模态框 -->
    <n-modal v-model:show="showCreateModal">
      <n-card
        style="width: 600px"
        title="创建新活动"
        :bordered="false"
        size="huge"
      >
        <activity-form @success="handleCreateSuccess" @cancel="showCreateModal = false" />
      </n-card>
    </n-modal>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NCard, NButton, NIcon, NTag, NInput, NSelect, NDatePicker, NPagination, NModal } from 'naive-ui'
import { SearchOutlined as SearchIcon, UserOutlined as UserIcon, EnvironmentOutlined as LocationIcon, PlusOutlined as PlusIcon } from '@vicons/antd'
import ActivityForm from '@/components/activity/ActivityForm.vue'
import { useActivityStore } from '@/stores/activityStore'
import type { Activity } from '@/types'

const router = useRouter()
const activityStore = useActivityStore()

const filters = ref({
  keyword: '',
  category: null,
  status: null,
  dateRange: null
})

const pagination = ref({
  current: 1,
  pageSize: 12,
  total: 0
})

const showCreateModal = ref(false)

const categoryOptions = [
  { label: '技术分享', value: 'tech' },
  { label: '社交活动', value: 'social' },
  { label: '体育运动', value: 'sports' },
  { label: '文化娱乐', value: 'culture' },
  { label: '教育培训', value: 'education' }
]

const statusOptions = [
  { label: '未开始', value: 'upcoming' },
  { label: '进行中', value: 'ongoing' },
  { label: '已结束', value: 'completed' },
  { label: '已取消', value: 'cancelled' }
]

const filteredActivities = computed(() => {
  return activityStore.activities.filter(activity => {
    // 关键词筛选
    if (filters.value.keyword && !activity.title.toLowerCase().includes(filters.value.keyword.toLowerCase())) {
      return false
    }
    
    // 分类筛选
    if (filters.value.category && activity.category !== filters.value.category) {
      return false
    }
    
    // 状态筛选
    if (filters.value.status && activity.status !== filters.value.status) {
      return false
    }
    
    // 日期筛选
    if (filters.value.dateRange) {
      const dateRange = filters.value.dateRange as [number, number]
      const start = dateRange[0]
      const end = dateRange[1]
      const activityTime = new Date(activity.startTime).getTime()
      if (activityTime < start || activityTime > end) {
        return false
      }
    }
    
    return true
  })
})

const getStatusType = (status: string) => {
  const types: Record<string, 'default' | 'error' | 'info' | 'success' | 'warning' | 'primary'> = {
    upcoming: 'info',
    ongoing: 'success',
    completed: 'default',
    cancelled: 'error'
  }
  return types[status as keyof typeof types] || 'default'
}

const getStatusText = (status: string) => {
  const texts = {
    upcoming: '未开始',
    ongoing: '进行中',
    completed: '已结束',
    cancelled: '已取消'
  }
  return texts[status as keyof typeof texts] || status
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

const handleRegister = (activity: Activity) => {
  router.push(`/activity/${activity.id}/register`)
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadActivities()
}

const handlePageSizeChange = (pageSize: number) => {
  pagination.value.pageSize = pageSize
  pagination.value.current = 1
  loadActivities()
}

const handleCreateSuccess = () => {
  showCreateModal.value = false
  loadActivities()
}

const loadActivities = async () => {
  await activityStore.loadActivities({
    page: pagination.value.current,
    size: pagination.value.pageSize
  })
  pagination.value.total = Math.ceil(activityStore.totalCount / pagination.value.pageSize)
}

onMounted(() => {
  loadActivities()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>