import axios from 'axios'
import type { AuthResponse, LoginCredentials, User } from '@/types'

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await axios.post('/api/auth/login', credentials)
    return response.data
  },

  async register(payload: {
    username: string
    email: string
    password: string
  }): Promise<AuthResponse> {
    const response = await axios.post('/api/auth/register', payload)
    return response.data
  },

  async updateProfile(payload: Partial<User>): Promise<AuthResponse> {
    const response = await axios.patch('/api/auth/profile', payload)
    return response.data
  }
}