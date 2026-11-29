'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { addLog } from '../../lib/logs'
import { formatPhone } from '../../lib/security'

export default function CallbackModal() {
  const { closeModal, showToast, session } = useApp()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const phoneDigits = phone.replace(/\D/g, '')
    if (!name || !phone) return showToast('Заполните имя и телефон', 'danger')
    if (phoneDigits.length !== 11) return showToast('Некорректный телефон', 'danger')
    addLog('callback_request', `${name}, ${phone}`, session)
    showToast('Заявка принята! Перезвоним.', 'success')
    closeModal()
  }

  return (
    <Modal title="Заказать звонок" onClose={closeModal}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label">Имя <span className="text-danger">*</span></label>
          <input type="text" className="form-control-custom" value={name}
                 onChange={e => setName(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Телефон <span className="text-danger">*</span></label>
          <div className="phone-input-wrapper">
            <span className="phone-flag">🇷🇺</span>
            <input type="tel" className="form-control-custom" value={phone}
                   onChange={e => setPhone(formatPhone(e.target.value))}
                   placeholder="+7 (___) ___-__-__" required />
          </div>
        </div>
        <button type="submit" className="btn-primary-custom btn-custom w-100"
                style={{ justifyContent: 'center' }}>
          Отправить
        </button>
      </form>
    </Modal>
  )
}