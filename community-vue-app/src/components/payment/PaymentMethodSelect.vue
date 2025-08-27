<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { NRadioGroup, NRadio, NSpace, NIcon } from 'naive-ui'
import { 
  WechatOutlined, 
  AlipayCircleOutlined, 
  CreditCardOutlined 
} from '@vicons/antd'

interface PaymentMethod {
  value: string
  label: string
  icon: any
  description?: string
}

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const paymentMethods = ref<PaymentMethod[]>([
  {
    value: 'wechat',
    label: '微信支付',
    icon: WechatOutlined,
    description: '推荐微信用户使用'
  },
  {
    value: 'alipay',
    label: '支付宝',
    icon: AlipayCircleOutlined,
    description: '推荐支付宝用户使用'
  },
  {
    value: 'bank',
    label: '银行卡',
    icon: CreditCardOutlined,
    description: '支持各大银行'
  }
])

const selectedMethod = ref(props.modelValue)

const handleChange = (value: string) => {
  selectedMethod.value = value
  emit('update:modelValue', value)
}

onMounted(() => {
  if (!selectedMethod.value && paymentMethods.value.length > 0) {
    selectedMethod.value = paymentMethods.value[0].value
    emit('update:modelValue', selectedMethod.value)
  }
})
</script>

<template>
  <div class="payment-method-select">
    <n-radio-group
      v-model:value="selectedMethod"
      @update:value="handleChange"
    >
      <n-space vertical :size="16">
        <n-radio
          v-for="method in paymentMethods"
          :key="method.value"
          :value="method.value"
          class="payment-method-item"
        >
          <div class="method-content">
            <div class="method-header">
              <n-icon :component="method.icon" size="24" class="method-icon" />
              <div class="method-info">
                <div class="method-label">{{ method.label }}</div>
                <div v-if="method.description" class="method-description">
                  {{ method.description }}
                </div>
              </div>
            </div>
          </div>
        </n-radio>
      </n-space>
    </n-radio-group>
  </div>
</template>

<style scoped>
.payment-method-item {
  width: 100%;
  padding: 16px;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.payment-method-item.n-radio--checked {
  border-color: #1890ff;
  background-color: #f0f7ff;
}

.method-content {
  display: flex;
  align-items: center;
  width: 100%;
}

.method-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.method-icon {
  color: #666;
}

.method-info {
  flex: 1;
}

.method-label {
  font-weight: 500;
  color: #1f2937;
}

.method-description {
  font-size: 12px;
  color: #6b7280;
  margin-top: 2px;
}
</style>