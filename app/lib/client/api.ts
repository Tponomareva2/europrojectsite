import type {
  AdminLog, AdminUser, Order, SessionUser,
} from '../types'

export type ApiResult<T> =
  | { success: true; value: T }
  | { success: false; error: string }

async function call<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      credentials: 'same-origin',
    })

    const text = await res.text()

    if (!text) {
      if (res.status >= 500) {
        console.error('[api] empty 5xx response', url, res.status)
        return { success: false, error: 'Сервер временно недоступен' }
      }
      console.error('[api] empty response', url, res.status)
      return { success: false, error: `Пустой ответ сервера (${res.status})` }
    }

    let json: any
    try {
      json = JSON.parse(text)
    } catch {
      console.error('[api] non-JSON response', url, res.status, text.slice(0, 300))
      return { success: false, error: `Ошибка сервера (${res.status})` }
    }

    if (!json || typeof json.success !== 'boolean') {
      console.error('[api] unexpected payload', url, res.status, json)
      return { success: false, error: `Некорректный ответ сервера (${res.status})` }
    }

    return json as ApiResult<T>
  } catch (e) {
    console.error('[api] network error', url, e)
    return { success: false, error: 'Ошибка сети' }
  }
}

export const api = {
  register: (body: { name: string; email: string; phone: string; password: string }) =>
    call<SessionUser>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    call<SessionUser>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  logout: () => call<true>('/api/auth/logout', { method: 'POST' }),

  me: () => call<SessionUser | null>('/api/auth/me'),

  callback: (body: { name: string; phone: string }) =>
    call<true>('/api/callback', { method: 'POST', body: JSON.stringify(body) }),

  forgotPassword: (email: string) =>
    call<{ sent: true; code?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (body: { email: string; code: string; password: string }) =>
    call<true>('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),

  createOrder: (body: {
    items: { product: string; quantity: number }[]
    city?: string
    comment?: string
  }) => call<Order>('/api/orders', { method: 'POST', body: JSON.stringify(body) }),

  myOrders: () => call<Order[]>('/api/orders'),

  adminUsers: () => call<AdminUser[]>('/api/admin/users'),
  adminOrders: () => call<Order[]>('/api/admin/orders'),
  adminLogs: () => call<AdminLog[]>('/api/admin/logs'),
  updateOrderStatus: (id: string, status: string) =>
    call<Order>(`/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}