import { cookies } from 'next/headers'
import { prisma } from '@/lib/server/prisma'
import { verifySession, COOKIE_NAME } from '@/lib/server/jwt'
import { HttpError } from '@/lib/server/http'

type SessionPayload = {
  sub: string
  email: string
  name: string
  role: 'client' | 'admin'
}

export async function getSession(): Promise<SessionPayload | null> {
  try {
    const store = await cookies()
    const token = store.get(COOKIE_NAME)?.value
    if (!token) return null
    return (await verifySession(token)) as SessionPayload
  } catch (e) {
    console.warn('[session] invalid token:', (e as Error)?.message)
    return null
  }
}

export async function getCurrentUser() {
  try {
    const session = await getSession()
    if (!session) return null

    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { id: true, email: true, name: true, phone: true, role: true },
    })
    if (!user) return null

    return {
      ...user,
      role: (user.role === 'ADMIN' ? 'admin' : 'client') as 'client' | 'admin',
    }
  } catch (e) {
    console.error('[getCurrentUser]', e)
    return null
  }
}

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession()
  if (!session) throw new HttpError('Требуется авторизация', 401)
  return session
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await requireAuth()
  if (session.role !== 'admin') throw new HttpError('Доступ запрещён', 403)
  return session
}