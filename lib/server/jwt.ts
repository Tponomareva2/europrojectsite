// lib/server/jwt.ts
import { SignJWT, jwtVerify } from 'jose'
import { HttpError } from './http'

const RAW = process.env.JWT_SECRET
const IS_PROD = process.env.NODE_ENV === 'production'

if (!RAW) {
  // Не бросаем исключение на этапе импорта — иначе упадёт весь роут.
  console.warn(
    IS_PROD
      ? '[jwt] JWT_SECRET is not set — auth endpoints will return 500 until it is configured'
      : '[jwt] JWT_SECRET not set — using insecure dev fallback'
  )
}

const SECRET = new TextEncoder().encode(RAW || 'dev-secret-change-me')

export const COOKIE_NAME = 'session'
export const MAX_AGE = 60 * 60 * 24 * 7 // 7 дней, в секундах

export interface SessionPayload {
  sub: string
  email: string
  role: 'client' | 'admin'
  name: string
}

export async function signSession(payload: SessionPayload): Promise<string> {
  if (!RAW && IS_PROD) {
    throw new HttpError('Вход временно недоступен: не настроен JWT_SECRET', 500)
  }
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(SECRET)
}

export async function verifySession(token: string): Promise<SessionPayload | null> {
  if (!RAW && IS_PROD) return null
  try {
    const { payload } = await jwtVerify(token, SECRET)
    const p = payload as Record<string, unknown>
    if (typeof p.sub !== 'string') return null
    return {
      sub: p.sub,
      email: String(p.email ?? ''),
      name: String(p.name ?? ''),
      role: String(p.role).toLowerCase() === 'admin' ? 'admin' : 'client',
    }
  } catch {
    return null
  }
}