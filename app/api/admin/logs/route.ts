import { prisma } from '@/lib/server/prisma'
import { requireAdmin } from '@/lib/server/session'
import { ok, handleApiError } from '@/lib/server/http'
import { connection } from 'next/server'

export async function GET() {
  await connection()
  try {
    await requireAdmin()
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { email: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 500,
    })
    return ok(logs)
  } catch (e) {
    return handleApiError(e)
  }
}