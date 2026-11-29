'use client'
import React, { useEffect, useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { K_USERS, K_ORDERS, K_LOG, load, save } from '../../lib/storage'
import { STATUSES } from '../../lib/data'
import { addLog } from '../../lib/logs'
import type { AdminTab, User, Order, LogEntry } from '../../lib/types'

export default function AdminModal() {
  const { session, closeModal, showToast } = useApp()
  const [tab, setTab] = useState<AdminTab>('users')
  const [users, setUsers] = useState<User[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [log, setLog] = useState<LogEntry[]>([])

  const refresh = () => {
    setUsers(load<User>(K_USERS))
    setOrders(load<Order>(K_ORDERS).slice().sort((a, b) => +new Date(b.date) - +new Date(a.date)))
    setLog(load<LogEntry>(K_LOG).slice().reverse())
  }

  useEffect(() => { refresh() }, [])

  const handleStatusChange = (orderId: number, newStatus: string) => {
    if (!session || session.role !== 'admin') return showToast('Доступ запрещён', 'danger')
    const all = load<Order>(K_ORDERS)
    const order = all.find(o => o.id === orderId)
    if (!order || order.status === newStatus) return
    order.status = newStatus
    order.history = order.history || []
    order.history.push({ status: newStatus, date: new Date().toISOString(), by: session.email })
    save(K_ORDERS, all)
    addLog('order_status_change', `Заказ №${orderId} → ${newStatus} (${session.email})`, session)
    showToast(`Статус заказа №${orderId} обновлён`, 'success')
    refresh()
  }

  return (
    <Modal
      title={<><i className="fas fa-shield-halved me-2"></i>Панель администратора</>}
      size="xl"
      onClose={closeModal}
    >
      <ul className="nav nav-tabs mb-3">
        {([
          { key: 'users', label: 'Пользователи' },
          { key: 'orders', label: 'Заказы' },
          { key: 'log', label: 'Журнал действий' },
        ] as const).map(t => (
          <li className="nav-item" key={t.key}>
            <button className={`nav-link ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          </li>
        ))}
      </ul>

      {tab === 'users' && (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead><tr><th>#</th><th>Имя</th><th>Email</th><th>Телефон</th><th>Роль</th><th>Регистрация</th></tr></thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted">Нет пользователей</td></tr>
              ) : users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td><span className={`role-badge ${u.role === 'admin' ? 'admin' : ''}`}>
                    {u.role === 'admin' ? 'Администратор' : 'Клиент'}
                  </span></td>
                  <td className="small text-muted">
                    {u.createdAt ? new Date(u.createdAt).toLocaleString('ru-RU') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div style={{ overflowX: 'auto' }}>
          <table className="admin-table">
            <thead><tr><th>#</th><th>Клиент</th><th>Товар</th><th>Кол-во</th><th>Дата</th><th>Статус</th><th>Изменить</th></tr></thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-muted">Заказов нет</td></tr>
              ) : orders.map(o => {
                const st = STATUSES[o.status] || STATUSES.new
                return (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.name}<div className="small text-muted">{o.clientEmail}</div></td>
                    <td>{o.product}</td>
                    <td>{o.quantity}</td>
                    <td className="small">{new Date(o.date).toLocaleString('ru-RU')}</td>
                    <td><span className={`status-badge ${st.cls}`}>{st.label}</span></td>
                    <td>
                      <select className="form-select-custom" value={o.status}
                              onChange={e => handleStatusChange(o.id, e.target.value)}
                              style={{ minWidth: 140, padding: '.4rem .6rem', fontSize: '.85rem' }}>
                        {Object.entries(STATUSES).map(([k, v]) => (
                          <option key={k} value={k}>{v.label}</option>
                        ))}
                      </select>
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
            <thead><tr><th>Время</th><th>Пользователь</th><th>Действие</th><th>Детали</th></tr></thead>
            <tbody>
              {log.length === 0 ? (
                <tr><td colSpan={4} className="text-center text-muted">Журнал пуст</td></tr>
              ) : log.map(l => (
                <tr key={l.id}>
                  <td className="small">{new Date(l.ts).toLocaleString('ru-RU')}</td>
                  <td className="small">{l.name}<div className="text-muted">{l.user}</div></td>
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