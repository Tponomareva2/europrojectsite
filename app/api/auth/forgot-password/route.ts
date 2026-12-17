import { NextRequest } from 'next/server'
import { randomInt } from 'crypto'
import { prisma } from '@/lib/server/prisma'
import { emailSchema } from '@/lib/server/validation'
import { ok, fail, handleApiError } from '@/lib/server/http'
import { hashResetCode } from '@/lib/server/reset-code'
import { checkForgotRateLimit, recordForgotAttempt } from '@/lib/server/rate-limit'
import { z } from 'zod'

const SHOW_CODE =
  process.env.NODE_ENV !== 'production' &&
  process.env.ALLOW_RESET_CODE_IN_RESPONSE !== 'false'

export async function POST(req: NextRequest) {
  try {
    const { email } = z.object({ email: emailSchema }).parse(await req.json())

    // Лимит на email: не более 5 запросов в час.
    // Рейт-лим считается до проверки существования — чтобы
    // нельзя было по 429 отличить зарегистрированный email от незарегистрированного.
    if (!checkForgotRateLimit(email)) {
      return fail('Слишком много запросов. Попробуйте позже.', 429)
    }
    recordForgotAttempt(email)

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return ok({ sent: true })

    const code = String(randomInt(100000, 1000000))
    const codeHash = hashResetCode(code)

    await prisma.$transaction([
      prisma.resetCode.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      prisma.resetCode.create({
        data: {
          userId: user.id,
          code: codeHash, // HMAC-SHA256
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      }),
      prisma.auditLog.create({
        data: { userId: user.id, action: 'password_reset_requested', details: email },
      }),
    ])

    // TODO prod: отправка email
    return ok(SHOW_CODE ? { sent: true, code } : { sent: true })
  } catch (e) {
    return handleApiError(e)
  }
}