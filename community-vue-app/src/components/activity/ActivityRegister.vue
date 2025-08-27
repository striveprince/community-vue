<script setup lang="ts">
import { ref, computed } from 'vue'
import { NModal, NForm, NFormItem, NInput, NButton, NSelect, NSpace, NAlert } from 'naive-ui'
import { useActivityStore } from '@/stores/activityStore'
import type { Activity } from '@/types'

const props = defineProps<{
  activity: Activity
}>()

const emit = defineEmits<{
  (e: 'success'): void
  (e: 'close'): void
}>()

const activityStore = useActivityStore()
const loading = ref(false)
const error = ref<string | null>(null)

const formData = ref({
  ticketId: '',
  quantity: 1,
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  remark: ''
})

const availableTickets = computed(() => {
  return props.activity.tickets?.filter(ticket => ticket.stock > ticket.sold) || []
})

const totalAmount = computed(() => {
  const ticket = props.activity.tickets?.find(t => t.id === formData.value.ticketId)
  if (!ticket) return 0
  return ticket.price * formData.value.quantity
})

const handleSubmit = async () => {
  try {
    loading.value = true
    error.value = null
    
    await activityStore.registerActivity(props.activity.id, {
      ticketId: formData.value.ticketId,
      quantity: formData.value.quantity,
      contactInfo: {
        name: formData.value.contactName,
        phone: formData.value.contactPhone,
        email: formData.value.contactEmail
      },
      remark: formData.value.remark
    })
    
    emit('success')
    emit('close')
  } catch (err: any) {
    error.value = err.message || '预约失败'
  } finally {
    loading.value = false
  }
}

const handleClose = () => {
  emit('close')
}
</script>

<template>
  <NModal
    :show="true"
    :mask-closable="false"
    :closable="false"
    preset="dialog"
    title="活动预约"
    :style="{ width: '600px' }"
  >
    <template #header>
      <div class="text-lg font-semibold">预约 {{ activity.title }}</div>
    </template>

    <NAlert v-if="error" type="error" :title="error" class="mb-4" />
    
    <NForm :model="formData" label-placement="left" label-width="auto">
      <!-- 票种选择 -->
      <NFormItem v-if="availableTickets.length > 0" label="票种" required>
        <NSelect
          v-model:value="formData.ticketId"
          :options="availableTickets.map(ticket => ({
            label: `${ticket.name} - ¥${ticket.price} (剩余${ticket.stock - ticket.sold}张)`,
            value: ticket.id
          }))"
          placeholder="请选择票种"
        />
      </NFormItem>

      <!-- 数量选择 -->
      <NFormItem v-if="formData.ticketId" label="数量" required>
        <NInputNumber
          v-model:value="formData.quantity"
          :min="1"
          :max="10"
          placeholder="请输入数量"
          oninput="value=value.replace(/[^0-9]/g,'')"
        />
      </NFormItem>

      <!-- 联系信息 -->
      <NFormItem label="姓名" required>
        <NInput
          v-model:value="formData.contactName"
          placeholder="请输入姓名"
        />
      </NFormItem>

      <NFormItem label="手机号" required>
        <NInput
          v-model:value="formData.contactPhone"
          placeholder="请输入手机号"
        />
      </NFormItem>

      <NFormItem label="邮箱">
        <NInput
          v-model:value="formData.contactEmail"
          placeholder="请输入邮箱"
        />
      </NFormItem>

      <NFormItem label="备注">
        <NInput
          v-model:value="formData.remark"
          type="textarea"
          placeholder="请输入备注信息"
        />
      </NFormItem>

      <!-- 金额显示 -->
      <div v-if="totalAmount > 0" class="text-right text-lg font-bold text-primary mb-4">
        总计: ¥{{ totalAmount }}
      </div>
    </NForm>

    <template #action>
      <NSpace>
        <NButton @click="handleClose">取消</NButton>
        <NButton
          type="primary"
          :loading="loading"
          :disabled="!formData.ticketId || !formData.contactName || !formData.contactPhone"
          @click="handleSubmit"
        >
          确认预约
        </NButton>
      </NSpace>
    </template>
  </NModal>
</template>

<style scoped>
.n-form-item {
  margin-bottom: 16px;
}
</style>