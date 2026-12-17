import { NextRequest, connection } from 'next/server'
import { prisma } from '@/lib/server/prisma'
import { requireAuth } from '@/lib/server/session'
import { orderSchema } from '@/lib/server/validation'
import { ok, handleApiError } from '@/lib/server/http'

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const data = orderSchema.parse(await req.json())

    const first = data.items[0]
    const totalQty = data.items.reduce((sum, item) => sum + item.quantity, 0)

    const order = await prisma.$transaction(async tx => {
      const created = await tx.order.create({
        data: {
          userId: session.sub,
          // legacy-поля для совместимости
          product: first.product,
          quantity: totalQty,
          city: data.city,
          comment: data.comment,
          status: 'NEW',
          history: {
            create: { status: 'NEW', changedBy: session.email },
          },
          items: {
            create: data.items.map(item => ({
              product: item.product,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          history: true,
          items: true,
        },
      })

      await tx.auditLog.create({
        data: {
          userId: session.sub,
          action: 'order_create',
          details: `Заказ ${created.id} — ${data.items
            .map(i => `${i.product} × ${i.quantity}`)
            .join(', ')}`,
        },
      })

      return created
    })

    return ok(order, { status: 201 })
  } catch (e) {
    return handleApiError(e)
  }
}

export async function GET() {
  await connection()
  try {
    const session = await requireAuth()
    const orders = await prisma.order.findMany({
      where: { userId: session.sub },
      include: {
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