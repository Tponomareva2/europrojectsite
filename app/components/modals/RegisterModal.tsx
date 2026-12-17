'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/client/api'
import { formatPhone } from '../../lib/format'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function RegisterModal() {
  const { closeModal, openModal, showToast, refreshSession } = useApp()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agree, setAgree] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    const nameN = name.trim().slice(0, 100)
    const emailN = email.trim().toLowerCase()
    const phoneN = phone.replace(/\D/g, '')

    if (nameN.length < 2) return setError('Введите имя (минимум 2 символа)')
    if (!EMAIL_RE.test(emailN)) return setError('Некорректный email')
    if (!/^\d{11}$/.test(phoneN)) return setError('Некорректный телефон (11 цифр)')
    if (password.length < 8) return setError('Пароль не короче 8 символов')
    if (password !== confirm) return setError('Пароли не совпадают')
    if (!agree) return setError('Подтвердите согласие на обработку ПД')

    setError('')
    setLoading(true)
    try {
      const res = await api.register({ name: nameN, email: emailN, phone: phoneN, password })
      if (!res.success) {
        setError(res.error || 'Не удалось зарегистрироваться')
        return
      }

      // Автоматический вход после регистрации
      let user = await refreshSession()
      if (!user) {
        // fallback, если бэкенд не выставил cookie при регистрации
        const loginRes = await api.login({ email: emailN, password })
        if (loginRes.success) user = await refreshSession()
      }

      if (user) {
        showToast(`Добро пожаловать, ${user.name}!`, 'success')
        closeModal()
        requestAnimationFrame(() => {
          requestAnimationFrame(() => openModal('cabinet'))
        })
      } else {
        showToast('Регистрация успешна! Войдите.', 'success')
        closeModal()
        openModal('login')
      }
    } catch (err) {
      console.error('[register]', err)
      setError('Ошибка сети. Проверьте соединение.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Регистрация" onClose={closeModal}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label" htmlFor="reg-name">
            Имя и фамилия <span className="text-danger">*</span>
          </label>
          <input
            id="reg-name" type="text" className="form-control-custom" value={name}
            onChange={e => { setName(e.target.value); if (error) setError('') }}
            required maxLength={100}
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="reg-email">
            Email <span className="text-danger">*</span>
          </label>
          <input
            id="reg-email" type="email" className="form-control-custom" value={email}
            onChange={e => { setEmail(e.target.value); if (error) setError('') }}
            required maxLength={254} autoComplete="email"
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="reg-phone">
            Телефон <span className="text-danger">*</span>
          </label>
          <div className="phone-input-wrapper">
            <span className="phone-flag">🇷🇺</span>
            <input
              id="reg-phone" type="tel" className="form-control-custom" value={phone}
              onChange={e => { setPhone(formatPhone(e.target.value)); if (error) setError('') }}
              placeholder="+7 (___) ___-__-__" required autoComplete="tel"
            />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="reg-password">Пароль (мин. 8 символов)</label>
          <input
            id="reg-password" type="password" className="form-control-custom" value={password}
            onChange={e => { setPassword(e.target.value); if (error) setError('') }}
            required minLength={8} maxLength={128} autoComplete="new-password"
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="reg-confirm">Подтверждение пароля</label>
          <input
            id="reg-confirm" type="password" className="form-control-custom" value={confirm}
            onChange={e => { setConfirm(e.target.value); if (error) setError('') }}
            required minLength={8} maxLength={128} autoComplete="new-password"
          />
        </div>
        <div className="form-check mb-3">
          <input
            type="checkbox" className="form-check-input" id="regAgree"
            checked={agree} onChange={e => { setAgree(e.target.checked); if (error) setError('') }}
            required
          />
           <label className="form-check-label" htmlFor="regAgree">
              Согласен с условиями и{' '}
              <a
                href="#"
                className="text-decoration-underline"
                onClick={e => { e.preventDefault(); openModal('privacy') }}
              >
                политикой обработки ПД
              </a>  
          </label>
        </div>
        {error && <div className="text-danger mb-3 small">{error}</div>}
        <button
          type="submit"
          className="btn-primary-custom btn-custom w-100"
          disabled={loading}
          style={{ justifyContent: 'center' }}
        >
          {loading ? <><i className="fas fa-spinner fa-spin me-2" />Загрузка...</> : 'Зарегистрироваться'}
        </button>
      </form>
    </Modal>
  )
}