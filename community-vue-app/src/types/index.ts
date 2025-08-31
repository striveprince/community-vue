export interface ChatMessage {
  id: string
  senderId: string
  receiverId?: string
  groupId?: string
  content: string
  contentType: 'text' | 'image' | 'video'
  extraData?: any
  createdAt: string
  read: boolean
  sender?: {
    id: string
    name: string
    avatar?: string
  }
}

export interface User {
  id: string
  username: string
  nickname?: string
  avatar?: string
  email?: string
  phone?: string
  bio?: string
  createdAt?: string
  lastLoginAt?: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface RegisterPayload {
  username: string
  email: string
  password: string
  confirmPassword: string
  nickname?: string
  phone?: string
}

export interface FollowRelation {
  followerId: string
  followingId: string
  createdAt: string
}

export interface FriendRequest {
  id: string
  senderId: string
  receiverId: string
  status: 'pending' | 'accepted' | 'rejected'
  remark?: string
  createdAt: string
}

export interface Friend {
  userId: string
  nickname: string
  avatar: string
  remark?: string
  tags?: string[]
  becomeFriendAt: string
}

export interface Activity {
  id: string
  title: string
  description: string
  startTime: string
  endTime: string
  location: string
  coverImage?: string
  maxParticipants?: number
  currentParticipants: number
  participantCount: number
  status: 'upcoming' | 'ongoing' | 'ended' | 'cancelled' | 'published' | 'available'
  creatorId: string
  creator?: User
  organizer?: {
    id: string
    name: string
    avatar?: string
  }
  category?: string
  price?: number
  originalPrice?: number
  image?: string
  tickets?: Ticket[]
  participants?: User[]
  createdAt: string
  updatedAt: string
}

export interface ActivityQueryParams {
  page?: number
  size?: number
  status?: string
  location?: string
  startTime?: string
  endTime?: string
  category?: string
}

export interface ActivityCreateData {
  title: string
  description: string
  startTime: string
  endTime: string
  location: string
  coverImage?: string
  maxParticipants?: number
  tickets?: Ticket[]
  category?: string
  price?: number
}

export interface Ticket {
  id: string
  name: string
  price: number
  stock: number
  sold: number
  description?: string
}

export interface Group {
  id: string
  name: string
  description: string
  avatar?: string
  creatorId: string
  memberCount: number
  createdAt: string
  updatedAt: string
}

export interface ChatGroup {
  id: string
  name: string
  avatar?: string
  memberCount: number
  createdAt: string
}

export interface Notification {
  id: string
  type: 'system' | 'activity' | 'social' | 'payment'
  title: string
  content: string
  isRead: boolean
  priority: 'low' | 'medium' | 'high'
  createdAt: string
  relatedId?: string
}

export interface Order {
  id: string
  orderNo: string
  userId: string
  activityId?: string
  ticketId?: string
  quantity: number
  amount: number
  totalAmount: number
  status: 'pending' | 'paid' | 'cancelled' | 'refunded'
  paymentMethod?: string
  createdAt: string
  updatedAt: string
}

export interface PaymentData {
  id: string
  paymentId: string
  orderId: string
  amount: number
  totalAmount: number
  status: 'pending' | 'completed' | 'failed' | 'paid'
  paymentMethod: string
  transactionId?: string
  paymentData?: {
    qrCode?: string
    paymentUrl?: string
  }
  createdAt: string
  updatedAt: string
}

export interface PaymentCreateData {
  orderId: string
  paymentMethod: string
  amount: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  size: number
  hasNext: boolean
}

export interface ApiResponse<T> {
  code: number
  message: string
  data: T
  timestamp: string
}

// 导出logger相关类型
export * from './logger'
