'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/client/api'
import { formatPhone } from '../../lib/format'

export default function CallbackModal() {
  const { closeModal, showToast } = useApp()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const nameN = name.trim().slice(0, 100)
    let phoneN = phone.replace(/\D/g, '')

    // Нормализуем номер к формату 7XXXXXXXXXX
    if (phoneN.length === 11 && phoneN.startsWith('8')) phoneN = '7' + phoneN.slice(1)
    if (phoneN.length === 10) phoneN = '7' + phoneN

    if (nameN.length < 2) {
      showToast('Введите имя', 'danger'); return
    }
    if (!/^7\d{10}$/.test(phoneN)) {
      showToast('Некорректный телефон', 'danger'); return
    }

    setLoading(true)
    try {
      const res = await api.callback({ name: nameN, phone: phoneN })
      if (!res.success) { showToast(res.error, 'danger'); return }
      showToast('Заявка принята! Перезвоним.', 'success')
      closeModal()
    } catch (err) {
      console.error('[callback]', err)
      showToast('Ошибка сети. Попробуйте ещё раз.', 'danger')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Заказать звонок" onClose={closeModal}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label">Имя <span className="text-danger">*</span></label>
          <input
            type="text"
            className="form-control-custom"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            maxLength={100}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Телефон <span className="text-danger">*</span></label>
          <div className="phone-input-wrapper">
            <span className="phone-flag">🇷🇺</span>
            <input
              type="tel"
              className="form-control-custom"
              value={phone}
              onChange={e => setPhone(formatPhone(e.target.value))}
              placeholder="+7 (___) ___-__-__"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary-custom btn-custom w-100"
          disabled={loading}
          style={{ justifyContent: 'center' }}
        >
          {loading
            ? <><i className="fas fa-spinner fa-spin me-2" />Отправка...</>
            : 'Отправить'}
        </button>
      </form>
    </Modal>
  )
}