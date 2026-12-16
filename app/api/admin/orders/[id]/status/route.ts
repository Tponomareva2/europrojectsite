import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/server/prisma'
import { requireAdmin } from '@/lib/server/session'
import { statusSchema } from '@/lib/server/validation'
import { ok, handleApiError, HttpError } from '@/lib/server/http'

const bodySchema = z.object({ status: statusSchema })

const ALLOWED: Record<string, string[]> = {
  NEW:         ['CONFIRMED', 'CANCELLED'],
  CONFIRMED:   ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED:   [],
  CANCELLED:   [],
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdmin()
    const { id } = await params                       // ← ключевое исправление для Next.js 16
    const { status } = bodySchema.parse(await req.json())
    const upper = status.toUpperCase()

    const updated = await prisma.$transaction(async tx => {
      const order = await tx.order.findUnique({ where: { id } })
      if (!order) throw new HttpError('Заказ не найден', 404)

      if (!ALLOWED[order.status]?.includes(upper)) {
        throw new HttpError('Переход статуса запрещён', 400)
      }

      const res = await tx.order.updateMany({
        where: { id, status: order.status },
        data: { status: upper as any },
      })
      if (res.count === 0) {
        throw new HttpError('Статус заказа уже изменён другим администратором', 409)
      }

      await tx.order.update({
        where: { id },
        data: {
          history: {
            create: { status: upper as any, changedBy: session.email },
          },
        },
      })

      await tx.auditLog.create({
        data: {
          userId: session.sub,
          action: 'order_status_change',
          details: `Заказ ${order.id}: ${order.status} → ${upper}`,
        },
      })

      return tx.order.findUnique({
        where: { id },
        include: {
          // было: history: true — без гарантированного порядка
          history: { orderBy: { createdAt: 'asc' } },
          items: true,
          user: { select: { email: true, name: true } },
        },
      })
    })

    // Защита от теоретического null (запись удалена параллельно и т.п.)
    if (!updated) throw new HttpError('Заказ не найден', 404)

    return ok(updated)
  } catch (e) {
    return handleApiError(e)
  }
}