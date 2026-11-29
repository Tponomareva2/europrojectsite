'use client'
import React from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { K_ORDERS, load } from '../../lib/storage'
import { STATUSES } from '../../lib/data'
import type { Order } from '../../lib/types'

export default function CabinetModal() {
  const { session, closeModal } = useApp()
  if (!session) return null

  const orders = load<Order>(K_ORDERS)
    .filter(o => o.clientEmail === session.email)
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))

  return (
    <Modal title="Личный кабинет" size="lg" onClose={closeModal}>
      <div className="d-flex align-items-center gap-3 mb-4">
        <div className="user-avatar" style={{ width: 64, height: 64, fontSize: '1.5rem' }}>
          {(session.name.charAt(0) || 'U').toUpperCase()}
        </div>
        <div>
          <h5 className="mb-0">{session.name}</h5>
          <div className="small text-muted">{session.email}{session.phone ? ' • ' + session.phone : ''}</div>
          <span className={`role-badge ${session.role === 'admin' ? 'admin' : ''} mt-1 d-inline-block`}>
            {session.role === 'admin' ? 'Администратор' : 'Клиент'}
          </span>
        </div>
      </div>
      <h6 className="mb-3 fw-bold">История заказов ({orders.length})</h6>
      {orders.length === 0 ? (
        <div className="alert alert-light border small">У вас пока нет заказов.</div>
      ) : orders.map(o => {
        const st = STATUSES[o.status] || STATUSES.new
        return (
          <div className="cabinet-order" key={o.id}>
            <div className="d-flex justify-content-between flex-wrap gap-2">
              <div>
                <strong>Заказ №{o.id}</strong>
                <div className="small text-muted">{new Date(o.date).toLocaleString('ru-RU')}</div>
              </div>
              <span className={`status-badge ${st.cls}`}>{st.label}</span>
            </div>
            <div className="mt-2 small">{o.product} × {o.quantity}</div>
            {o.city && <div className="small text-muted">Город: {o.city}</div>}
            {o.comment && <div className="small text-muted">Комментарий: {o.comment}</div>}
            <div className="history-timeline">
              {(o.history || []).map((h, i) => (
                <div key={i}>
                  {new Date(h.date).toLocaleString('ru-RU')} — {STATUSES[h.status]?.label || h.status} ({h.by})
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </Modal>
  )
}