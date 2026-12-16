'use client'
import React, { useEffect, useRef, useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/client/api'
import { STATUSES } from '../../lib/data'
import { getUnitPrice, formatRub, formatItemsTotal } from '../../lib/price'
import type { Order } from '../../lib/types'

export default function CabinetModal() {
  const { session, closeModal, showToast } = useApp()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  // стабильная ссылка на showToast — как в AdminModal
  const showToastRef = useRef(showToast)
  useEffect(() => { showToastRef.current = showToast }, [showToast])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await api.myOrders()
        if (!alive) return
        if (!res.success) showToastRef.current(res.error, 'danger')
        else setOrders(res.value)
      } catch (err) {
        if (alive) {
          console.error('[cabinet]', err)
          showToastRef.current('Ошибка загрузки заказов', 'danger')
        }
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => { alive = false }
  }, []) // пустые deps — запрос один раз на маунт

  if (!session) return null

  return (
    <Modal title="Личный кабинет" size="lg" onClose={closeModal}>
      <div className="d-flex align-items-center gap-3 mb-4">
        <div className="user-avatar" style={{ width: 64, height: 64, fontSize: '1.5rem' }}>
          {(session.name?.charAt(0) || 'U').toUpperCase()}
        </div>
        <div>
          <h5 className="mb-0">{session.name}</h5>
          <div className="small text-muted">
            {session.email}
            {session.phone ? ' • ' + session.phone : ''}
          </div>
          <span className={`role-badge ${session.role === 'admin' ? 'admin' : ''} mt-1 d-inline-block`}>
            {session.role === 'admin' ? 'Администратор' : 'Клиент'}
          </span>
        </div>
      </div>

      <h6 className="mb-3 fw-bold">
        История заказов ({loading ? '…' : orders.length})
      </h6>

      {loading ? (
        <div className="text-muted small"><i className="fas fa-spinner fa-spin me-2" />Загрузка...</div>
      ) : orders.length === 0 ? (
        <div className="alert alert-light border small">У вас пока нет заказов.</div>
      ) : orders.map(o => {
        const st = STATUSES[o.status.toLowerCase()] || STATUSES.new
        const rawItems = (o as any).items as { id?: string; product: string; quantity: number }[] | undefined
        const items = rawItems && rawItems.length > 0
          ? rawItems
          : (o.product ? [{ product: o.product, quantity: o.quantity ?? 1 }] : [])

        return (
          <div className="cabinet-order" key={o.id}>
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                <strong>Заказ №{o.id.slice(-6)}</strong>
                <div className="small text-muted">
                  {new Date(o.createdAt).toLocaleString('ru-RU')}
                </div>
              </div>
              <span className={`status-badge ${st.cls}`}>{st.label}</span>
            </div>

            <div className="mt-2 small">
              {items.length === 0 ? (
                <span className="text-muted">Состав заказа не указан</span>
              ) : (
                items.map((item, idx) => {
                  const unit = getUnitPrice(item.product)
                  const sub = unit !== null ? formatRub(unit * item.quantity) : 'По запросу'
                  return (
                    <div key={item.id ?? `${item.product}-${idx}`} className="d-flex justify-content-between gap-2">
                      <span>{item.product} × {item.quantity}</span>
                      <span className="text-muted">{sub}</span>
                    </div>
                  )
                })
              )}
              {items.length > 0 && (
                <div className="fw-bold mt-1">Итого: {formatItemsTotal(items)}</div>
              )}
            </div>

            {o.city && <div className="small text-muted mt-1">Город: {o.city}</div>}
            {o.comment && <div className="small text-muted">Комментарий: {o.comment}</div>}

            {o.history?.length > 0 && (   // безопасная проверка
              <div className="history-timeline">
                {o.history.map(h => (
                  <div key={h.id}>
                    {new Date(h.createdAt).toLocaleString('ru-RU')} —{' '}
                    {STATUSES[h.status.toLowerCase()]?.label || h.status} ({h.changedBy})
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </Modal>
  )
}