'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { registerAPI } from '../../lib/auth'
import { formatPhone, isCryptoAvailable } from '../../lib/security'

export default function RegisterModal() {
  const { closeModal, openModal, showToast } = useApp()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agree, setAgree] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const phoneDigits = phone.replace(/\D/g, '')
    if (!name || !email || !phone) return showToast('Заполните все поля', 'danger')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Некорректный email', 'danger')
    if (phoneDigits.length !== 11) return showToast('Некорректный телефон', 'danger')
    if (password.length < 6) return showToast('Пароль минимум 6 символов', 'danger')
    if (password !== confirm) return showToast('Пароли не совпадают', 'danger')
    if (!agree) return showToast('Подтвердите согласие', 'danger')
    if (!isCryptoAvailable()) return showToast('Требуется HTTPS для регистрации', 'danger')

    setLoading(true)
    try {
      const res = await registerAPI({ name, email, phone, password })
      if (res.success) {
        showToast('Регистрация успешна! Войдите.', 'success')
        closeModal()
        setTimeout(() => openModal('login'), 300)
      } else {
        showToast(res.error || 'Ошибка регистрации', 'danger')
      }
    } catch (err) {
      console.error(err); showToast('Ошибка регистрации. Попробуйте позже.', 'danger')
    } finally { setLoading(false) }
  }

  return (
    <Modal title="Регистрация" onClose={closeModal}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label">Имя и фамилия <span className="text-danger">*</span></label>
          <input type="text" className="form-control-custom" value={name}
                 onChange={e => setName(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Email <span className="text-danger">*</span></label>
          <input type="email" className="form-control-custom" value={email}
                 onChange={e => setEmail(e.target.value)} required />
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
        <div className="mb-3">
          <label className="form-label">Пароль (мин. 6 символов)</label>
          <input type="password" className="form-control-custom" value={password}
                 onChange={e => setPassword(e.target.value)} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Подтверждение пароля</label>
          <input type="password" className="form-control-custom" value={confirm}
                 onChange={e => setConfirm(e.target.value)} required />
        </div>
        <div className="form-check mb-3">
          <input type="checkbox" className="form-check-input" id="regAgree"
                 checked={agree} onChange={e => setAgree(e.target.checked)} required />
          <label className="form-check-label" htmlFor="regAgree">
            Согласен с условиями и политикой обработки ПД
          </label>
        </div>
        <button type="submit" className="btn-primary-custom btn-custom w-100"
                disabled={loading} style={{ justifyContent: 'center' }}>
          {loading ? <><i className="fas fa-spinner fa-spin me-2"></i>Загрузка...</> : 'Зарегистрироваться'}
        </button>
      </form>
    </Modal>
  )
}