'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/client/api'
import { STATUSES, ALLOWED_TRANSITIONS } from '../../lib/data'
import { formatItemsTotal, resolveOrderItems } from '../../lib/price'
import type { AdminTab, AdminUser, AdminLog, Order } from '../../lib/types'

export default function AdminModal() {
  const { session, closeModal, showToast } = useApp()
  const showToastRef = useRef(showToast)
  useEffect(() => { showToastRef.current = showToast }, [showToast])

  const [tab, setTab] = useState<AdminTab>('users')
  const [users, setUsers] = useState<AdminUser[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [log, setLog] = useState<AdminLog[]>([])
  const [loading, setLoading] = useState(true)

  // Параллельные обновления разных заказов: Set + ref-гард
  const [statusBusy, setStatusBusy] = useState<Set<string>>(new Set())
  const statusBusyRef = useRef<Set<string>>(new Set())

  const isAdmin = session?.role === 'admin'

  const refresh = useCallback(async () => {
    if (!isAdmin) { setLoading(false); return }
    setLoading(true)
    try {
      const [u, o, l] = await Promise.all([
        api.adminUsers(), api.adminOrders(), api.adminLogs(),
      ])
      const errors: string[] = []
      if (u.success) setUsers(u.value); else errors.push(u.error)
      if (o.success) setOrders(o.value); else errors.push(o.error)
      if (l.success) setLog(l.value); else errors.push(l.error)
      if (errors.length) showToastRef.current(errors[0], 'danger')
    } catch (err) {
      console.error('[admin refresh]', err)
      showToastRef.current('Ошибка загрузки данных', 'danger')
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => { refresh() }, [refresh])

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    if (statusBusyRef.current.has(orderId)) return
    statusBusyRef.current.add(orderId)
    setStatusBusy(new Set(statusBusyRef.current))

    try {
      const res = await api.updateOrderStatus(orderId, newStatus)
      if (!res.success) { showToastRef.current(res.error, 'danger'); return }

      const patch = res.value ?? {}
      setOrders(prev => prev.map(o =>
        o.id === orderId ? { ...o, ...patch } : o
      ))

      try {
        const logs = await api.adminLogs()
        if (logs.success) setLog(logs.value)
      } catch (err) {
        console.error('[admin logs refetch]', err)
      }
    } catch (err) {
      console.error('[admin status]', err)
      showToastRef.current('Ошибка сети', 'danger')
    } finally {
      statusBusyRef.current.delete(orderId)
      setStatusBusy(new Set(statusBusyRef.current))
    }
  }

  if (!isAdmin) return null

  return (
    <Modal
      title={<><i className="fas fa-shield-halved me-2" />Панель администратора</>}
      size="xl"
      onClose={closeModal}
    >
      <ul className="nav nav-tabs mb-3">
        {([
          { key: 'users',  label: 'Пользователи' },
          { key: 'orders', label: 'Заказы' },
          { key: 'log',    label: 'Журнал действий' },
        ] as const).map(t => (
          <li className="nav-item" key={t.key}>
            <button
              className={`nav-link ${tab === t.key ? 'active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          </li>
        ))}
      </ul>

      {loading && (
        <div className="text-muted small mb-2"><i className="fas fa-spinner fa-spin me-2" />Загрузка...</div>
      )}

      {tab === 'users' && (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th><th>Имя</th><th>Телефон</th>
                <th>Роль</th><th>Регистрация</th><th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted">Нет пользователей</td></tr>
              ) : users.map(u => {
                const blocked = u.blockedUntil && new Date(u.blockedUntil) > new Date()
                return (
                  <tr key={u.id}>
                    <td>{u.email}</td>
                    <td>{u.name}</td>
                    <td>{u.phone || '—'}</td>
                    <td>
                      <span className={`role-badge ${u.role === 'ADMIN' ? 'admin' : ''}`}>
                        {u.role === 'ADMIN' ? 'Администратор' : 'Клиент'}
                      </span>
                    </td>
                    <td className="small text-muted">
                      {new Date(u.createdAt).toLocaleString('ru-RU')}
                    </td>
                    <td className="small">
                      {blocked
                        ? <span className="text-danger">Заблокирован до {new Date(u.blockedUntil!).toLocaleTimeString('ru-RU')}</span>
                        : <span className="text-muted">—</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th><th>Клиент</th><th>Товар</th><th>Кол-во</th>
                <th>Сумма</th><th>Дата</th><th>Статус</th><th>Изменить</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-muted">Заказов нет</td></tr>
              ) : orders.map(o => {
                const st = STATUSES[o.status.toLowerCase()] || STATUSES.new
                const allowed = ALLOWED_TRANSITIONS[o.status.toLowerCase()] ?? []
                const canChange = allowed.length > 0

                const items = resolveOrderItems(o)

                return (
                  <tr key={o.id}>
                    <td className="small">…{o.id.slice(-6)}</td>
                    <td>
                      {o.user?.name || '—'}
                      <div className="small text-muted">{o.user?.email}</div>
                    </td>
                    <td>
                      {items.length === 0 ? '—' : items.map((item, idx) => (
                        <div key={item.id ?? `${item.product}-${idx}`}>{item.product}</div>
                      ))}
                    </td>
                    <td>
                      {items.length === 0 ? '—' : items.map((item, idx) => (
                        <div key={item.id ?? `${item.product}-${idx}`}>{item.quantity}</div>
                      ))}
                    </td>
                    <td className="small fw-semibold">
                      {items.length === 0 ? '—' : formatItemsTotal(items)}
                    </td>
                    <td className="small">{new Date(o.createdAt).toLocaleString('ru-RU')}</td>
                    <td><span className={`status-badge ${st.cls}`}>{st.label}</span></td>
                    <td>
                      {canChange ? (
                        <select
                          className="form-select-custom"
                          value={o.status.toLowerCase()}
                          onChange={e => handleStatusChange(o.id, e.target.value)}
                          disabled={statusBusy.has(o.id)}
                          style={{ minWidth: 140, padding: '.4rem .6rem', fontSize: '.85rem' }}
                        >
                          <option value={o.status.toLowerCase()}>{st.label}</option>
                          {allowed.map(k => (
                            <option key={k} value={k}>{STATUSES[k]?.label ?? k}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="small text-muted">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'log' && (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead>
              <tr><th>Время</th><th>Пользователь</th><th>Действие</th><th>Детали</th></tr>
            </thead>
            <tbody>
              {log.length === 0 ? (
                <tr><td colSpan={4} className="text-center text-muted">Журнал пуст</td></tr>
              ) : log.map(l => (
                <tr key={l.id}>
                  <td className="small">{new Date(l.createdAt).toLocaleString('ru-RU')}</td>
                  <td className="small">
                    {l.user?.name || 'Гость'}
                    <div className="text-muted">{l.user?.email || '—'}</div>
                  </td>
                  <td className="small"><code>{l.action}</code></td>
                  <td className="small">{l.details || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  )
}