<script setup lang="ts">
import { ref, computed, onUnmounted, watch } from 'vue'
import { 
  NModal, NSpin, NAlert, NButton, NResult, NSpace, 
  NImage, NText, NIcon 
} from 'naive-ui'
import { 
  WechatOutlined, 
  AlipayCircleOutlined, 
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined
} from '@vicons/antd'
import { usePaymentStore } from '@/stores/paymentStore'
import PaymentMethodSelect from './PaymentMethodSelect.vue'
import type { Order } from '@/types'

interface PaymentResult {
  success: boolean
  message: string
  paymentId?: string
  orderId?: string
}

const props = defineProps<{
  order: Order
  show: boolean
}>()

const emit = defineEmits<{
  (e: 'success', result: PaymentResult): void
  (e: 'close'): void
  (e: 'cancel'): void
}>()

const paymentStore = usePaymentStore()
const selectedMethod = ref('wechat')
const paymentStep = ref<'select' | 'processing' | 'success' | 'failed'>('select')
const qrCodeUrl = ref('')
const paymentUrl = ref('')

const paymentStatus = computed(() => {
  if (paymentStep.value === 'success') return 'success'
  if (paymentStep.value === 'failed') return 'error'
  if (paymentStep.value === 'processing') return 'processing'
  return 'default'
})

const handlePayment = async () => {
  if (!props.order?.id) return
  
  paymentStep.value = 'processing'
  
  try {
    const payment = await paymentStore.createPayment(props.order.id, selectedMethod.value as 'wechat' | 'alipay' | 'bank')
    
    // 处理支付数据
    if (payment.paymentData?.qrCode) {
      qrCodeUrl.value = payment.paymentData.qrCode
    }
    if (payment.paymentData?.paymentUrl) {
      paymentUrl.value = payment.paymentData.paymentUrl
    }
    
    // 如果是微信/支付宝，显示二维码
    if (['wechat', 'alipay'].includes(selectedMethod.value)) {
      // 保持处理状态，等待用户扫码
    } else {
      // 银行卡支付，跳转到银行页面或显示处理中
      if (paymentUrl.value) {
        window.open(paymentUrl.value, '_blank')
      }
    }
  } catch (error) {
    paymentStep.value = 'failed'
    console.error('Payment failed:', error)
  }
}

const handleSuccess = () => {
  paymentStep.value = 'success'
  emit('success', {
    success: true,
    message: '支付成功',
    paymentId: paymentStore.currentPayment?.paymentId,
    orderId: props.order.id
  })
}

const handleFailure = () => {
  paymentStep.value = 'failed'
  emit('success', {
    success: false,
    message: '支付失败',
    paymentId: paymentStore.currentPayment?.paymentId,
    orderId: props.order.id
  })
}

const handleClose = () => {
  paymentStore.cleanup()
  paymentStep.value = 'select'
  qrCodeUrl.value = ''
  paymentUrl.value = ''
  emit('close')
}

const handleCancel = () => {
  if (paymentStore.currentPayment?.paymentId) {
    paymentStore.cancelPayment(paymentStore.currentPayment.paymentId)
  }
  handleClose()
  emit('cancel')
}

const openPaymentWindow = () => {
  if (paymentUrl.value) {
    window.open(paymentUrl.value, '_blank')
  }
}

// 监听支付状态变化
watch(() => paymentStore.isPaymentSuccess, (success) => {
  if (success) {
    handleSuccess()
  }
})

watch(() => paymentStore.isPaymentFailed, (failed) => {
  if (failed) {
    handleFailure()
  }
})

onUnmounted(() => {
  paymentStore.cleanup()
})
</script>

<template>
  <NModal
    :show="show"
    :mask-closable="false"
    :closable="false"
    preset="dialog"
    :style="{ width: '500px', maxWidth: '90vw' }"
  >
    <template #header>
      <div class="text-lg font-semibold">
        {{ paymentStep === 'select' ? '选择支付方式' : '支付处理中' }}
      </div>
    </template>

    <div class="payment-processor">
      <!-- 选择支付方式 -->
      <div v-if="paymentStep === 'select'">
        <div class="mb-4">
          <NText class="text-gray-600">订单金额: </NText>
          <NText strong class="text-primary text-lg">¥{{ order?.totalAmount }}</NText>
        </div>
        
        <PaymentMethodSelect v-model="selectedMethod" />
        
        <div class="mt-6 flex justify-end space-x-3">
          <NButton @click="handleCancel">取消</NButton>
            <NButton type="primary" @click="handlePayment">立即支付</NButton>
        </div>
      </div>

      <!-- 支付处理中 -->
      <div v-else-if="paymentStep === 'processing'">
        <NSpin size="large">
          <div class="text-center py-8">
            <NIcon :component="ClockCircleOutlined" size="48" class="text-blue-500 mb-4" />
            <div class="text-lg font-medium mb-2">支付处理中</div>
            <div class="text-gray-500">请稍候...</div>
            
            <!-- 显示二维码 -->
            <div v-if="qrCodeUrl" class="mt-6">
              <NImage
                :src="qrCodeUrl"
                width="200"
                height="200"
                class="mx-auto"
              />
              <div class="text-sm text-gray-500 mt-2">
                请使用{{ selectedMethod === 'wechat' ? '微信' : '支付宝' }}扫描二维码完成支付
              </div>
            </div>
            
            <!-- 显示跳转链接 -->
            <div v-else-if="paymentUrl" class="mt-6">
            <NButton type="primary" @click="openPaymentWindow">
              跳转到支付页面
            </NButton>
            </div>
          </div>
        </NSpin>
        
        <div class="mt-6 flex justify-center">
          <NButton @click="handleCancel">取消支付</NButton>
        </div>
      </div>

      <!-- 支付成功 -->
      <div v-else-if="paymentStep === 'success'">
        <NResult
          status="success"
          title="支付成功"
          description="您的订单已支付成功，可以开始参与活动了！"
        >
          <template #icon>
            <NIcon :component="CheckCircleOutlined" size="64" class="text-green-500" />
          </template>
          
          <template #footer>
            <NSpace vertical>
              <div class="text-center text-gray-600">
                订单号: {{ order?.orderNo }}<br>
                支付金额: ¥{{ order?.totalAmount }}
              </div>
              <NButton type="primary" @click="handleClose">完成</NButton>
            </NSpace>
          </template>
        </NResult>
      </div>

      <!-- 支付失败 -->
      <div v-else-if="paymentStep === 'failed'">
        <NResult
          status="error"
          title="支付失败"
          description="支付过程中出现问题，请重试或选择其他支付方式"
        >
          <template #icon>
            <NIcon :component="CloseCircleOutlined" size="64" class="text-red-500" />
          </template>
          
          <template #footer>
            <NSpace>
              <NButton @click="handleClose">关闭</NButton>
              <NButton type="primary" @click="paymentStep = 'select'">重试</NButton>
            </NSpace>
          </template>
        </NResult>
      </div>
    </div>
  </NModal>
</template>

<style scoped>
.payment-processor {
  min-height: 300px;
}
</style>