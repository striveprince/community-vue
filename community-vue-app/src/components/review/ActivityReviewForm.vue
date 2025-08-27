<script setup lang="ts">
import { ref } from 'vue'
import { NRate, NInput, NButton, NUpload, NImage, NSpace, NAlert } from 'naive-ui'
import { CameraOutlined, DeleteOutlined } from '@vicons/antd'
import { activityService } from '@/services/activityService'

interface Props {
  activityId: string
  activityTitle: string
  onSuccess?: () => void
  onCancel?: () => void
}

const props = defineProps<Props>()

const rating = ref(5)
const comment = ref('')
const images = ref<string[]>([])
const isSubmitting = ref(false)
const errorMessage = ref('')

const handleSubmit = async () => {
  if (!comment.value.trim()) {
    errorMessage.value = '请填写评价内容'
    return
  }

  isSubmitting.value = true
  errorMessage.value = ''

  try {
    await activityService.submitReview(props.activityId, {
      rating: rating.value,
      comment: comment.value.trim(),
      images: images.value
    })

    // 清空表单
    rating.value = 5
    comment.value = ''
    images.value = []

    // 触发成功回调
    if (props.onSuccess) {
      props.onSuccess()
    }
  } catch (error: any) {
    errorMessage.value = error.message || '提交评价失败'
  } finally {
    isSubmitting.value = false
  }
}

const handleImageUpload = (options: any) => {
  // 这里应该是实际上传图片的逻辑
  // 暂时模拟上传成功
  const file = options.file as File
  const reader = new FileReader()
  reader.onload = (e) => {
    images.value.push(e.target?.result as string)
  }
  reader.readAsDataURL(file)
  return false // 阻止默认上传
}

const removeImage = (index: number) => {
  images.value.splice(index, 1)
}
</script>

<template>
  <div class="activity-review-form">
    <h3 class="text-lg font-semibold mb-4">评价活动: {{ activityTitle }}</h3>

    <NAlert v-if="errorMessage" type="error" class="mb-4">
      {{ errorMessage }}
    </NAlert>

    <div class="space-y-4">
      <!-- 评分 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">评分</label>
        <NRate v-model:value="rating" :count="5" />
        <span class="ml-2 text-sm text-gray-500">{{ rating }} 星</span>
      </div>

      <!-- 评价内容 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">评价内容</label>
        <NInput
          v-model:value="comment"
          type="textarea"
          placeholder="请分享您的活动体验..."
          :rows="4"
          class="w-full"
        />
      </div>

      <!-- 图片上传 -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">上传图片</label>
        <NUpload
          :max="5"
          :default-file-list="[]"
          :custom-request="handleImageUpload"
          accept="image/*"
        >
          <NButton>
            <template #icon>
              <NIcon :component="CameraOutlined" />
            </template>
            选择图片
          </NButton>
        </NUpload>

        <!-- 图片预览 -->
        <div v-if="images.length > 0" class="mt-3 grid grid-cols-3 gap-2">
          <div v-for="(image, index) in images" :key="index" class="relative">
            <NImage
              :src="image"
              width="80"
              height="80"
              class="rounded object-cover"
            />
            <NButton
              size="tiny"
              type="error"
              class="absolute -top-1 -right-1"
              @click="removeImage(index)"
            >
              <NIcon :component="DeleteOutlined" />
            </NButton>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <NSpace>
        <NButton
          type="primary"
          :loading="isSubmitting"
          @click="handleSubmit"
        >
          提交评价
        </NButton>
        <NButton
          v-if="onCancel"
          @click="onCancel"
        >
          取消
        </NButton>
      </NSpace>
    </div>
  </div>
</template>

<style scoped>
.activity-review-form {
  max-width: 600px;
}
</style>