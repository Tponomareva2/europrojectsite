'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/client/api'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function LoginModal() {
  const { closeModal, openModal, showToast, refreshSession, handleNavClick } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return

    const emailN = email.trim().toLowerCase()
    if (!emailN) return setError('Введите email')
    if (!EMAIL_RE.test(emailN)) return setError('Некорректный email')
    if (!password) return setError('Введите пароль')

    setError('')
    setLoading(true)
    try {
      const res = await api.login({ email: emailN, password })
      if (!res.success) {
        setError(res.error || 'Не удалось войти. Попробуйте ещё раз.')
        return
      }
      await refreshSession()
      showToast(`Добро пожаловать, ${res.value.name}!`, 'success')
      closeModal()
      if (res.value.role !== 'admin') {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => handleNavClick('order'))
        })
      }
    } catch (err) {
      console.error('[login]', err)
      setError('Ошибка сети. Проверьте соединение.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Вход" onClose={closeModal}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            className="form-control-custom"
            value={email}
            onChange={e => { setEmail(e.target.value); if (error) setError('') }}
            autoComplete="username"
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="login-password">Пароль</label>
          <input
            id="login-password"
            type="password"
            className="form-control-custom"
            value={password}
            onChange={e => { setPassword(e.target.value); if (error) setError('') }}
            autoComplete="current-password"
            required
          />
        </div>
        {error && <div className="text-danger mb-3 small">{error}</div>}
        <button
          type="submit"
          className="btn-primary-custom btn-custom w-100"
          disabled={loading}
          style={{ justifyContent: 'center' }}
        >
          {loading ? <><i className="fas fa-spinner fa-spin me-2" />Загрузка...</> : 'Войти'}
        </button>
        <div className="d-flex justify-content-between mt-2">
          <a href="#" className="small" onClick={e => { e.preventDefault(); openModal('reset') }}>Забыли пароль?</a>
          <a href="#" className="small" onClick={e => { e.preventDefault(); openModal('register') }}>Регистрация</a>
        </div>
      </form>
    </Modal>
  )
}