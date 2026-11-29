'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { loginAPI } from '../../lib/auth'
import { saveSession } from '../../lib/storage'
import { isCryptoAvailable } from '../../lib/security'

export default function LoginModal() {
  const { closeModal, openModal, showToast, setSession } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) return showToast('Заполните email и пароль', 'danger')
    if (!isCryptoAvailable()) return showToast('Требуется HTTPS для входа', 'danger')
    setLoading(true)
    try {
      const res = await loginAPI(email, password)
      if (res.success && res.user) {
        saveSession(res.user); setSession(res.user)
        showToast(`Добро пожаловать, ${res.user.name}!`, 'success')
        closeModal()
      } else {
        setError(res.error || 'Ошибка входа')
      }
    } catch (err) {
      console.error(err); setError('Произошла ошибка. Попробуйте позже.')
    } finally { setLoading(false) }
  }

  return (
    <Modal title="Вход" onClose={closeModal}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" className="form-control-custom" value={email}
                 onChange={e => { setEmail(e.target.value); setError('') }} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Пароль</label>
          <input type="password" className="form-control-custom" value={password}
                 onChange={e => { setPassword(e.target.value); setError('') }} required />
        </div>
        {error && <div className="text-danger mb-3 small">{error}</div>}
        <button type="submit" className="btn-primary-custom btn-custom w-100"
                disabled={loading} style={{ justifyContent: 'center' }}>
          {loading ? <><i className="fas fa-spinner fa-spin me-2"></i>Загрузка...</> : 'Войти'}
        </button>
        <div className="d-flex justify-content-between mt-2">
          <a href="#" className="small" onClick={e => { e.preventDefault(); openModal('reset') }}>Забыли пароль?</a>
          <a href="#" className="small" onClick={e => { e.preventDefault(); openModal('register') }}>Регистрация</a>
        </div>
      </form>
    </Modal>
  )
}