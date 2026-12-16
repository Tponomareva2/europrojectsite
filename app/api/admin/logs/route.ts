import { prisma } from '@/lib/server/prisma'
import { requireAdmin } from '@/lib/server/session'
import { ok, handleApiError } from '@/lib/server/http'

export async function GET() {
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