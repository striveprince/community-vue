import api from './api'
import type { PaymentData, PaymentCreateData, Order, ApiResponse } from '@/types'

export const paymentService = {
  // 创建支付订单
  async createPayment(orderId: string, paymentMethod: 'wechat' | 'alipay' | 'bank'): Promise<PaymentData> {
    try {
      const response = await api.post<ApiResponse<PaymentData>>('/payments/create', {
        orderId,
        paymentMethod
      })
      return response.data.data
    } catch (error) {
      console.error('Error creating payment:', error)
      throw new Error('创建支付订单失败')
    }
  },

  // 获取支付状态
  async getPaymentStatus(paymentId: string): Promise<PaymentData> {
    try {
      const response = await api.get<ApiResponse<PaymentData>>(`/payments/${paymentId}/status`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching payment status:', error)
      throw new Error('获取支付状态失败')
    }
  },

  // 查询订单详情
  async getOrderDetail(orderId: string): Promise<Order> {
    try {
      const response = await api.get<ApiResponse<Order>>(`/orders/${orderId}`)
      return response.data.data
    } catch (error) {
      console.error('Error fetching order detail:', error)
      throw new Error('获取订单详情失败')
    }
  },

  // 取消支付
  async cancelPayment(paymentId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>(`/payments/${paymentId}/cancel`)
    } catch (error) {
      console.error('Error canceling payment:', error)
      throw new Error('取消支付失败')
    }
  },

  // 获取支付方式列表
  async getPaymentMethods(): Promise<Array<{ value: string; label: string; icon: string }>> {
    try {
      const response = await api.get<ApiResponse<Array<{ value: string; label: string; icon: string }>>>('/payments/methods')
      return response.data.data
    } catch (error) {
      console.error('Error fetching payment methods:', error)
      return [
        { value: 'wechat', label: '微信支付', icon: 'i-carbon-logo-wechat' },
        { value: 'alipay', label: '支付宝', icon: 'i-carbon-logo-alipay' },
        { value: 'bank', label: '银行卡', icon: 'i-carbon-credit-card' }
      ]
    }
  },

  // 模拟支付成功（开发环境使用）
  async mockPaymentSuccess(paymentId: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>(`/payments/${paymentId}/mock-success`)
    } catch (error) {
      console.error('Error mocking payment success:', error)
      throw new Error('模拟支付失败')
    }
  },

  // 获取支付历史
  async getPaymentHistory(params?: {
    page?: number
    size?: number
    status?: string
  }): Promise<{ items: PaymentData[]; total: number }> {
    try {
      const response = await api.get<ApiResponse<{ items: PaymentData[]; total: number }>>(
        '/payments/history',
        { params }
      )
      return response.data.data
    } catch (error) {
      console.error('Error fetching payment history:', error)
      throw new Error('获取支付历史失败')
    }
  },

  // 申请退款
  async requestRefund(orderId: string, reason: string): Promise<void> {
    try {
      await api.post<ApiResponse<void>>(`/orders/${orderId}/refund`, { reason })
    } catch (error) {
      console.error('Error requesting refund:', error)
      throw new Error('申请退款失败')
    }
  }
}