<script setup lang="ts">
import { ref } from 'vue'
import { NForm, NFormItem, NInput, NSelect, NDatePicker, NButton, NSpace } from 'naive-ui'
import { useActivityStore } from '@/stores/activityStore'
import type { Ticket } from '@/types'

const emit = defineEmits<{
  (e: 'success'): void
  (e: 'cancel'): void
}>()

const activityStore = useActivityStore()
const isSubmitting = ref(false)

const formData = ref({
  title: '',
  description: '',
  category: '',
  startTime: null as number | null,
  endTime: null as number | null,
  location: '',
  price: 0,
  maxParticipants: 10,
  tickets: [
    {
      id: 'default',
      name: '标准票',
      price: 0,
      stock: 10,
      sold: 0,
      description: '标准活动门票'
    }
  ] as Ticket[]
})

const categoryOptions = [
  { label: '技术分享', value: 'tech' },
  { label: '社交活动', value: 'social' },
  { label: '体育运动', value: 'sports' },
  { label: '文化娱乐', value: 'culture' },
  { label: '教育培训', value: 'education' }
]

const handleSubmit = async () => {
  isSubmitting.value = true
  try {
    const submitData = {
      ...formData.value,
      startTime: formData.value.startTime ? new Date(formData.value.startTime).toISOString() : '',
      endTime: formData.value.endTime ? new Date(formData.value.endTime).toISOString() : ''
    }
    await activityStore.createActivity(submitData)
    emit('success')
  } catch (error) {
    console.error('创建活动失败:', error)
  } finally {
    isSubmitting.value = false
  }
}

const handleCancel = () => {
  emit('cancel')
}
</script>

<template>
  <NForm :model="formData" label-placement="top">
    <NFormItem label="活动标题" required>
      <NInput v-model:value="formData.title" placeholder="请输入活动标题" />
    </NFormItem>
    
    <NFormItem label="活动描述">
      <NInput
        v-model:value="formData.description"
        type="textarea"
        placeholder="请输入活动描述"
        :rows="3"
      />
    </NFormItem>
    
    <NFormItem label="活动分类" required>
      <NSelect
        v-model:value="formData.category"
        :options="categoryOptions"
        placeholder="请选择活动分类"
      />
    </NFormItem>
    
    <NFormItem label="开始时间" required>
      <NDatePicker
        v-model:value="formData.startTime"
        type="datetime"
        placeholder="请选择开始时间"
      />
    </NFormItem>
    
    <NFormItem label="结束时间" required>
      <NDatePicker
        v-model:value="formData.endTime"
        type="datetime"
        placeholder="请选择结束时间"
      />
    </NFormItem>
    
    <NFormItem label="活动地点" required>
      <NInput v-model:value="formData.location" placeholder="请输入活动地点" />
    </NFormItem>
    
    <NFormItem label="活动价格">
      <NInput
        :value="formData.price.toString()"
        @update:value="val => formData.price = Number(val)"
        placeholder="请输入活动价格"
        :min="0"
      />
    </NFormItem>
    
    <NFormItem label="最大参与人数">
      <NInput
        :value="formData.maxParticipants.toString()"
        @update:value="val => formData.maxParticipants = Number(val)"
        placeholder="请输入最大参与人数"
        :min="1"
      />
    </NFormItem>
    
    <NSpace>
      <NButton @click="handleCancel">取消</NButton>
      <NButton
        type="primary"
        :loading="isSubmitting"
        @click="handleSubmit"
        :disabled="!formData.title || !formData.category || !formData.startTime || !formData.endTime || !formData.location"
      >
        创建活动
      </NButton>
    </NSpace>
  </NForm>
</template>