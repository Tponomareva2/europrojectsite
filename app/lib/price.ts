import { PRODUCTS } from './data'

export interface OrderItemLike {
  id?: string
  product: string
  quantity: number
}

export function parsePrice(priceStr: string): number | null {
  const cleaned = priceStr.replace(/\s/g, '')
  const m = cleaned.match(/\d+/)
  if (!m) return null
  const num = Number(m[0])
  return Number.isFinite(num) ? num : null
}

export function getUnitPrice(productName: string): number | null {
  const p = PRODUCTS.find(x => x.name === productName)
  if (!p) return null
  return parsePrice(p.price)
}

export function formatRub(value: number): string {
  return value.toLocaleString('ru-RU') + ' ₽'
}

export function getItemsTotal(items: OrderItemLike[]) {
  let total = 0
  let hasOnRequest = false
  let hasKnown = false

  for (const it of items) {
    const unit = getUnitPrice(it.product)
    const qty = Number.isFinite(it.quantity) ? Math.max(0, it.quantity) : 0
    if (unit === null) {
      hasOnRequest = true
    } else {
      hasKnown = true
      total += unit * qty
    }
  }

  return { total, hasOnRequest, hasKnown }
}

export function formatItemsTotal(items: OrderItemLike[]): string {
  const { total, hasOnRequest, hasKnown } = getItemsTotal(items)
  if (!hasKnown && hasOnRequest) return 'По запросу'
  if (hasKnown && hasOnRequest) return `${formatRub(total)} + по запросу`
  if (hasKnown) return formatRub(total)
  return '—'
}

/**
 * Возвращает состав заказа: новое поле `items`, если есть,
 * иначе — legacy-поля `product` + `quantity`.
 */
export function resolveOrderItems(o: {
  items?: OrderItemLike[] | null
  product?: string
  quantity?: number
}): OrderItemLike[] {
  if (o.items && o.items.length > 0) return o.items
  return o.product ? [{ product: o.product, quantity: o.quantity ?? 1 }] : []
}