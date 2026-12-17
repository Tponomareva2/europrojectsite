import { NextRequest } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { hashPassword } from '@/lib/server/password'
import { ok, fail, handleApiError, HttpError } from '@/lib/server/http'
import { verifyResetCode } from '@/lib/server/reset-code'
import {
  checkResetRateLimit, recordResetAttempt, clearResetAttempts,
} from '@/lib/server/rate-limit'
import { z } from 'zod'

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  code: z.string().regex(/^\d{6}$/),
  password: z.string().min(8, 'Пароль минимум 8 символов').max(128),
})

export async function POST(req: NextRequest) {
  try {
    const { email, code, password } = schema.parse(await req.json())

    if (!checkResetRateLimit(email)) {
      return fail('Слишком много попыток. Попробуйте позже.', 429)
    }

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) { recordResetAttempt(email); return fail('Неверный код', 400) }

    const rec = await prisma.resetCode.findFirst({
      where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    })

    if (!rec || !verifyResetCode(rec.code, code)) {
      recordResetAttempt(email)
      return fail('Неверный или истёкший код', 400)
    }

    // Хешируем ДО транзакции: Argon2id медленный, не держим лок БД зря.
    const passwordHash = await hashPassword(password)

    await prisma.$transaction(async tx => {
      const claimed = await tx.resetCode.updateMany({
        where: { id: rec.id, usedAt: null },
        data: { usedAt: new Date() },
      })
      if (claimed.count === 0) {
        throw new HttpError('Код уже использован', 400)
      }
      await tx.user.update({ where: { id: user.id }, data: { passwordHash } })
      await tx.auditLog.create({
        data: { userId: user.id, action: 'password_reset_success', details: email },
      })
    })

    clearResetAttempts(email)
    return ok(true)
  } catch (e) {
    return handleApiError(e)
  }
}