import type { SessionUser } from './types'

export const K_USERS    = 'server_users_v2'
export const K_SESSION  = 'server_session_v2'
export const K_ORDERS   = 'server_orders_v2'
export const K_ATTEMPTS = 'server_attempts_v2'
export const K_LOG      = 'server_audit_log_v2'
export const K_RESET    = 'server_reset_codes_v2'

export function load<T = any>(k: string): T[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(k) || '[]') } catch { return [] }
}

export function save<T = any>(k: string, v: T): void {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(k, JSON.stringify(v)) }
  catch (e) { console.error('save failed', k, e) }
}

export function getSession(): SessionUser | null {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem(K_SESSION) || 'null') } catch { return null }
}

export function saveSession(u: SessionUser | null): void {
  if (typeof window === 'undefined') return
  try {
    if (u) localStorage.setItem(K_SESSION, JSON.stringify(u))
    else localStorage.removeItem(K_SESSION)
  } catch (e) { console.error('saveSession failed', e) }
}