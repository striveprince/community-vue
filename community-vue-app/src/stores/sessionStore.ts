import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useSessionStore = defineStore('session', () => {
  const userId = ref<string>('')
  const token = ref<string>('')
  const expiresAt = ref<string>('')

  const setSession = (newUserId: string, newToken: string, newExpiresAt: string) => {
    userId.value = newUserId
    token.value = newToken
    expiresAt.value = newExpiresAt
  }

  const clearSession = () => {
    userId.value = ''
    token.value = ''
    expiresAt.value = ''
  }

  return {
    userId,
    token,
    expiresAt,
    setSession,
    clearSession
  }
})