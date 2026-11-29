import { K_ATTEMPTS, load } from './storage'

export function newId(): number {
  return Date.now() * 1000 + Math.floor(Math.random() * 1000)
}

export function formatPhone(value: string): string {
  let v = value.replace(/\D/g, '')
  if (v.length === 0) return ''
  if (v.startsWith('8')) v = '7' + v.substring(1)
  if (!v.startsWith('7')) v = '7' + v
  let formatted = '+7'
  if (v.length > 1) formatted += ' (' + v.substring(1, 4)
  if (v.length >= 4) formatted += ') ' + v.substring(4, 7)
  if (v.length >= 8) formatted += '-' + v.substring(7, 9)
  if (v.length >= 10) formatted += '-' + v.substring(9, 11)
  return formatted
}

type Attempts = Record<string, { count: number; blockUntil: number }>

function getAttempts(): Attempts {
  if (typeof window === 'undefined') return {}
  try { return JSON.parse(localStorage.getItem(K_ATTEMPTS) || '{}') } catch { return {} }
}

function saveAttempts(a: Attempts): void {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(K_ATTEMPTS, JSON.stringify(a)) }
  catch (e) { console.warn('saveAttempts failed', e) }
}

export function isBlocked(email: string): boolean {
  const a = getAttempts()[email]
  if (!a || !a.blockUntil) return false
  if (Date.now() < a.blockUntil) return true
  const all = getAttempts(); delete all[email]; saveAttempts(all)
  return false
}

export function registerFailed(email: string): void {
  const all = getAttempts()
  const rec = all[email] || { count: 0, blockUntil: 0 }
  rec.count += 1
  if (rec.count >= 5) { rec.blockUntil = Date.now() + 15 * 60 * 1000; rec.count = 0 }
  all[email] = rec
  saveAttempts(all)
}

export function resetFailed(email: string): void {
  const all = getAttempts(); delete all[email]; saveAttempts(all)
}

export function isCryptoAvailable(): boolean {
  return typeof window !== 'undefined' && typeof crypto !== 'undefined' && !!crypto.subtle
}