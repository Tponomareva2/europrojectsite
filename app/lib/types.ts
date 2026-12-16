export type Role = 'client' | 'admin'
export type ToastType = 'success' | 'danger' | 'info'
export type AdminTab = 'users' | 'orders' | 'log'

export interface SessionUser {
  id: string
  name: string
  email: string
  phone?: string | null
  role: Role
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string | null
  role: Role
  passwordHash?: string
  salt?: string
  createdAt?: string
}

export interface Product {
  id: number
  name: string
  desc: string
  price: string
  image: string
  category: string
}

export interface OrderHistoryEntry {
  id: string
  status: string
  createdAt: string
  changedBy: string
}

export interface OrderItem {
  id?: string
  product: string
  quantity: number
}

export interface Order {
  id: string
  userId: string
  product: string
  quantity: number
  city: string | null
  comment: string | null
  status: string
  createdAt: string
  updatedAt?: string
  history: OrderHistoryEntry[]
  /** Возвращается всеми order-эндпоинтами; может отсутствовать в легаси-данных */
  items?: OrderItem[]
  /** Возвращается только админским эндпоинтом /api/admin/orders */
  user?: { email: string; name: string } | null
}

export interface AdminUser {
  id: string
  email: string
  name: string
  phone: string | null
  /** Prisma enum: 'ADMIN' | 'CLIENT' */
  role: 'ADMIN' | 'CLIENT'
  createdAt: string
  failedAttempts: number
  blockedUntil: string | null
}

export interface AdminLog {
  id: string
  createdAt: string
  action: string
  details: string | null
  user: { email: string; name: string } | null
}

export interface ToastItem {
  id: number
  msg: string
  type: ToastType
}

export interface StatusMeta { label: string; cls: string }