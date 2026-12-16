import { ok } from '@/lib/server/http'
import { COOKIE_NAME } from '@/lib/server/jwt'

export async function POST() {
  const res = ok(true)
  res.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  })
  return res
}