import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services/authService'
import type { User, AuthResponse } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = ref('')

  const isLoggedIn = computed(() => !!token.value)
  const userInfo = computed(() => user.value)

  const login = async (credentials: { username: string; password: string }) => {
    const response = await authService.login(credentials)
    token.value = response.token
    user.value = response.user
    localStorage.setItem('token', response.token)
    return response
  }

  const register = async (payload: { 
    username: string
    email: string
    password: string 
  }) => {
    const response = await authService.register(payload)
    token.value = response.token
    user.value = response.user
    localStorage.setItem('token', response.token)
    return response
  }

  const logout = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
  }

  const updateProfile = async (payload: Partial<User>) => {
    const response = await authService.updateProfile(payload)
    user.value = response.user
    return response
  }

  return {
    user,
    token,
    isLoggedIn,
    userInfo,
    login,
    logout,
    register,
    updateProfile
  }
})