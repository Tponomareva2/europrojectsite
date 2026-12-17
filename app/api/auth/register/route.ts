import { NextRequest } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { hashPassword } from '@/lib/server/password'
import { registerSchema } from '@/lib/server/validation'
import { ok, fail, handleApiError } from '@/lib/server/http'
import { signSession, COOKIE_NAME, MAX_AGE } from '@/lib/server/jwt'

export async function POST(req: NextRequest) {
  try {
    const data = registerSchema.parse(await req.json())

    const exists = await prisma.user.findUnique({ where: { email: data.email } })
    if (exists) return fail('Пользователь с таким email уже существует', 409)

    const passwordHash = await hashPassword(data.password)

    let user
    try {
      user = await prisma.$transaction(async tx => {
        const created = await tx.user.create({
          data: {
            email: data.email,
            name: data.name,
            phone: data.phone,
            passwordHash,
            role: 'CLIENT',
          },
        })
        await tx.auditLog.create({
          data: { userId: created.id, action: 'register', details: created.email },
        })
        return created
      })
    } catch (e: unknown) {
      // P2002 — гонка: параллельный запрос успел создать пользователя
      // между нашим findUnique и create.
      if (e && typeof e === 'object' && 'code' in e && (e as { code?: string }).code === 'P2002') {
        return fail('Пользователь с таким email уже существует', 409)
      }
      throw e
    }

    const token = await signSession({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: 'client',
    })

    const res = ok(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: 'client',
      },
      { status: 201 },
    )
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: MAX_AGE,
      path: '/',
    })
    return res
  } catch (e) {
    return handleApiError(e)
  }
}