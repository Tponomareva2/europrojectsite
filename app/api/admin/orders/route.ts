import { prisma } from '@/lib/server/prisma'
import { requireAdmin } from '@/lib/server/session'
import { ok, handleApiError } from '@/lib/server/http'
import { connection } from 'next/server'

export async function GET() {
  await connection()
  try {
    await requireAdmin()
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { email: true, name: true } },
        history: { orderBy: { createdAt: 'asc' } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    })
    return ok(orders)
  } catch (e) {
    return handleApiError(e)
  }
}