import type { SessionUser, User } from './types'
import { K_USERS, load, save } from './storage'
import { addLog } from './logs'
import { newId, isBlocked, registerFailed, resetFailed, isCryptoAvailable } from './security'

export async function hashPassword(password: string, saltHex: string | null = null) {
  if (!isCryptoAvailable()) throw new Error('crypto.subtle недоступен. Требуется HTTPS или localhost.')
  const enc = new TextEncoder()
  if (!saltHex) {
    const s = crypto.getRandomValues(new Uint8Array(16))
    saltHex = Array.from(s).map(b => b.toString(16).padStart(2, '0')).join('')
  }
  const saltBytes = new Uint8Array(saltHex.match(/.{2}/g)!.map(h => parseInt(h, 16)))
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    keyMaterial, 256
  )
  const hash = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('')
  return { hash, salt: saltHex }
}

export async function verifyPassword(password: string, saltHex: string, expectedHash: string) {
  const { hash } = await hashPassword(password, saltHex)
  return hash === expectedHash
}

export async function registerAPI({ name, email, phone, password }: { name: string; email: string; phone: string; password: string }) {
  email = email.trim().toLowerCase()
  const users = load<User>(K_USERS)
  if (users.find(u => u.email === email)) {
    return { success: false as const, error: 'Пользователь с таким email уже существует' }
  }
  const { hash, salt } = await hashPassword(password)
  const newUser: User = {
    id: newId(), name: name.trim(), email, phone,
    passwordHash: hash, salt, role: 'client',
    createdAt: new Date().toISOString(),
  }
  users.push(newUser)
  save(K_USERS, users)
  addLog('register', `Зарегистрирован клиент ${email}`, newUser)
  return {
    success: true as const,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } as SessionUser,
  }
}

export async function loginAPI(email: string, password: string) {
  email = email.trim().toLowerCase()
  if (isBlocked(email)) {
    addLog('login_blocked', `Попытка входа в заблокированный аккаунт ${email}`)
    return { success: false as const, error: 'Аккаунт временно заблокирован (15 мин) из-за множества неудачных попыток.' }
  }
  const users = load<User>(K_USERS)
  const user = users.find(u => u.email === email)
  let ok = false
  if (user && user.salt && user.passwordHash) {
    ok = await verifyPassword(password, user.salt, user.passwordHash)
  }
  if (!user || !ok) {
    registerFailed(email)
    addLog('login_failed', `Неудачный вход: ${email}`)
    return { success: false as const, error: 'Неверный email или пароль' }
  }
  resetFailed(email)
  addLog('login_success', `Вход: ${email}`, user)
  return {
    success: true as const,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role } as SessionUser,
  }
}

export async function seedAdmin(): Promise<void> {
  if (!isCryptoAvailable()) {
    console.warn('crypto.subtle недоступен — админ не будет создан. Нужен HTTPS / localhost.')
    return
  }
  const users = load<User>(K_USERS)
  if (users.find(u => u.email === 'admin@europroject.ru')) return
  const { hash, salt } = await hashPassword('admin123')
  users.push({
    id: newId(), name: 'Администратор',
    email: 'admin@europroject.ru', phone: '+7 (999) 000-00-00',
    passwordHash: hash, salt, role: 'admin',
    createdAt: new Date().toISOString(),
  })
  save(K_USERS, users)
  addLog('seed', 'Создан администратор по умолчанию')
}