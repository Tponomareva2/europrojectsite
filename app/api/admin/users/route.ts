import { prisma } from '@/lib/server/prisma'
import { requireAdmin } from '@/lib/server/session'
import { ok, handleApiError } from '@/lib/server/http'
import { connection } from 'next/server'

export async function GET() {
  await connection()
  try {
    await requireAdmin()
    const users = await prisma.user.findMany({
      select: {
        id: true, email: true, name: true, phone: true,
        role: true, createdAt: true, failedAttempts: true, blockedUntil: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    return ok(users)
  } catch (e) {
    return handleApiError(e)
  }
}