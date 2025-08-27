import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { paymentService } from '@/services/paymentService'
import type { PaymentData, Order, PaymentCreateData } from '@/types'

export const usePaymentStore = defineStore('payment', () => {
  // 状态
  const currentPayment = ref<PaymentData | null>(null)
  const currentOrder = ref<Order | null>(null)
  const paymentHistory = ref<PaymentData[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const pollingInterval = ref<number | null>(null)

  // 计算属性
  const isPaymentPending = computed(() => {
    return currentPayment.value?.status === 'pending'
  })

  const isPaymentSuccess = computed(() => {
    return currentPayment.value?.status === 'paid'
  })

  const isPaymentFailed = computed(() => {
    return currentPayment.value?.status === 'failed'
  })

  // Actions
  const createPayment = async (orderId: string, paymentMethod: 'wechat' | 'alipay' | 'bank') => {
    isLoading.value = true
    error.value = null
    
    try {
      const payment = await paymentService.createPayment(orderId, paymentMethod)
      currentPayment.value = payment
      
      // 开始轮询支付状态
      startPaymentPolling(payment.paymentId)
      
      return payment
    } catch (err) {
      error.value = err instanceof Error ? err.message : '创建支付失败'
      console.error('Error creating payment:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const getPaymentStatus = async (paymentId: string) => {
    try {
      const payment = await paymentService.getPaymentStatus(paymentId)
      currentPayment.value = payment
      return payment
    } catch (err) {
      console.error('Error fetching payment status:', err)
      throw err
    }
  }

  const getOrderDetail = async (orderId: string) => {
    try {
      const order = await paymentService.getOrderDetail(orderId)
      currentOrder.value = order
      return order
    } catch (err) {
      console.error('Error fetching order detail:', err)
      throw err
    }
  }

  const cancelPayment = async (paymentId: string) => {
    isLoading.value = true
    
    try {
      await paymentService.cancelPayment(paymentId)
      stopPaymentPolling()
      currentPayment.value = null
    } catch (err) {
      error.value = err instanceof Error ? err.message : '取消支付失败'
      console.error('Error canceling payment:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const startPaymentPolling = (paymentId: string) => {
    stopPaymentPolling()
    
    pollingInterval.value = window.setInterval(async () => {
      try {
        const payment = await getPaymentStatus(paymentId)
        
        // 如果支付完成或失败，停止轮询
        if (payment.status !== 'pending') {
          stopPaymentPolling()
        }
      } catch (err) {
        console.error('Error during payment polling:', err)
        stopPaymentPolling()
      }
    }, 3000) // 每3秒轮询一次
  }

  const stopPaymentPolling = () => {
    if (pollingInterval.value) {
      clearInterval(pollingInterval.value)
      pollingInterval.value = null
    }
  }

  const getPaymentMethods = async () => {
    try {
      return await paymentService.getPaymentMethods()
    } catch (err) {
      console.error('Error fetching payment methods:', err)
      throw err
    }
  }

  const getPaymentHistory = async (params?: {
    page?: number
    size?: number
    status?: string
  }) => {
    try {
      const response = await paymentService.getPaymentHistory(params)
      paymentHistory.value = response.items
      return response
    } catch (err) {
      console.error('Error fetching payment history:', err)
      throw err
    }
  }

  const requestRefund = async (orderId: string, reason: string) => {
    isLoading.value = true
    
    try {
      await paymentService.requestRefund(orderId, reason)
    } catch (err) {
      error.value = err instanceof Error ? err.message : '申请退款失败'
      console.error('Error requesting refund:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const clearError = () => {
    error.value = null
  }

  const reset = () => {
    currentPayment.value = null
    currentOrder.value = null
    error.value = null
    stopPaymentPolling()
  }

  // 清理
  const cleanup = () => {
    stopPaymentPolling()
  }

  return {
    // State
    currentPayment,
    currentOrder,
    paymentHistory,
    isLoading,
    error,
    
    // Getters
    isPaymentPending,
    isPaymentSuccess,
    isPaymentFailed,
    
    // Actions
    createPayment,
    getPaymentStatus,
    getOrderDetail,
    cancelPayment,
    getPaymentMethods,
    getPaymentHistory,
    requestRefund,
    clearError,
    reset,
    cleanup
  }
})