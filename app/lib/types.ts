export type Role = 'client' | 'admin'
export type ToastType = 'success' | 'danger' | 'info'
export type AdminTab = 'users' | 'orders' | 'log'

export interface SessionUser {
  id: string | number
  name: string
  email: string
  phone?: string
  role: Role
}

export interface User {
  id: string | number
  name: string
  email: string
  phone?: string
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
  status: string
  date: string
  by: string
}

export interface Order {
  id: number
  clientEmail: string
  name: string
  phone: string
  email: string
  product: string
  quantity: number
  city: string
  comment: string
  status: string
  date: string
  history: OrderHistoryEntry[]
}

export interface LogEntry {
  id: number
  ts: string
  user: string
  name: string
  action: string
  details: string
}

export interface ToastItem {
  id: number
  msg: string
  type: ToastType
}

export interface StatusMeta { label: string; cls: string }