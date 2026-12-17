import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/server/prisma'
import { getSession } from '@/lib/server/session'
import { nameSchema, phoneSchema } from '@/lib/server/validation'
import { ok, fail, handleApiError } from '@/lib/server/http'
import { connection } from 'next/server'

const schema = z.object({
  name: nameSchema,
  phone: phoneSchema,
})

export async function POST(req: NextRequest) {
  await connection() // опционально, но безопасно
  try {
    const { name, phone } = schema.parse(await req.json())
    const session = await getSession()

    await prisma.auditLog.create({
      data: {
        userId: session?.sub ?? null,
        action: 'callback_request',
        details: `${name}, ${phone}`,
      },
    })

    return ok(true, { status: 201 })
  } catch (e) {
    if (e instanceof z.ZodError) {
      return fail(e.issues[0]?.message ?? 'Некорректные данные', 422)
    }
    return handleApiError(e)
  }
}