import api from './api'
import type { AuthResponse, LoginCredentials, User } from '@/types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post('/v1/users/login', credentials)
    return response.data
  },

  async register(payload: {
    username: string
    email: string
    password: string
  }): Promise<AuthResponse> {
    const response = await api.post('/v1/users/register', payload)
    return response.data
  },

  async updateProfile(payload: Partial<User>): Promise<AuthResponse> {
    const response = await api.patch('/api/auth/profile', payload)
    return response.data
  }
}
