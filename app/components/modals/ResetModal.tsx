'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { api } from '../../lib/client/api'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function ResetModal() {
  const { closeModal, openModal, showToast } = useApp()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [pwd, setPwd] = useState('')
  const [pwd2, setPwd2] = useState('')
  const [info, setInfo] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [requestLoading, setRequestLoading] = useState(false)

  const handleRequest = async () => {
    const emailN = email.trim().toLowerCase()
    if (!emailN) return setError('Введите email')
    if (!EMAIL_RE.test(emailN)) return setError('Некорректный email')

    setError('')
    setRequestLoading(true)
    try {
      const res = await api.forgotPassword(emailN)
      if (!res.success) { setError(res.error || 'Ошибка'); return }
      setEmail(emailN)
      setInfo(
        res.value.code
          ? `Код отправлен на ${emailN}. Демо-режим: код ${res.value.code}`
          : `Если аккаунт существует, письмо с кодом отправлено на ${emailN}.`
      )
      setStep(2)
    } catch (err) {
      console.error('[reset]', err)
      setError('Ошибка сети')
    } finally {
      setRequestLoading(false)
    }
  }

  const handleConfirm = async () => {
    const codeN = code.trim()
    if (!/^\d{6}$/.test(codeN)) return setError('Код должен быть из 6 цифр')
    if (pwd.length < 8) return setError('Пароль не короче 8 символов')
    if (pwd !== pwd2) return setError('Пароли не совпадают')

    setError('')
    setLoading(true)
    try {
      const res = await api.resetPassword({ email, code: codeN, password: pwd })
      if (!res.success) { setError(res.error || 'Ошибка'); return }
      showToast('Пароль изменён. Войдите.', 'success')
      closeModal()
      openModal('login')
    } catch (err) {
      console.error('[reset-confirm]', err)
      setError('Ошибка сети')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Восстановление пароля" onClose={closeModal}>
      {step === 1 ? (
        <>
          <p className="small text-muted">Введите email, привязанный к аккаунту.</p>
          <input
            type="email" className="form-control-custom mb-3" value={email}
            onChange={e => { setEmail(e.target.value); if (error) setError('') }}
            placeholder="Email" autoComplete="email"
          />
          {error && <div className="text-danger mb-2 small">{error}</div>}
          <button
            className="btn-primary-custom btn-custom w-100"
            onClick={handleRequest} disabled={requestLoading}
            style={{ justifyContent: 'center' }}
          >
            {requestLoading ? <><i className="fas fa-spinner fa-spin me-2" />Отправка...</> : 'Получить код'}
          </button>
        </>
      ) : (
        <>
          <div className="alert alert-info small">{info}</div>
          <input
            type="text" className="form-control-custom mb-2" value={code}
            onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 6)); if (error) setError('') }}
            placeholder="Код из письма" maxLength={6} inputMode="numeric"
          />
          <input
            type="password" className="form-control-custom mb-2" value={pwd}
            onChange={e => { setPwd(e.target.value); if (error) setError('') }}
            placeholder="Новый пароль (мин. 8)" minLength={8} maxLength={128}
          />
          <input
            type="password" className="form-control-custom mb-3" value={pwd2}
            onChange={e => { setPwd2(e.target.value); if (error) setError('') }}
            placeholder="Повторите пароль" minLength={8} maxLength={128}
          />
          {error && <div className="text-danger mb-2 small">{error}</div>}
          <button
            className="btn-primary-custom btn-custom w-100"
            onClick={handleConfirm} disabled={loading}
            style={{ justifyContent: 'center' }}
          >
            {loading ? <><i className="fas fa-spinner fa-spin me-2" />Смена...</> : 'Сменить пароль'}
          </button>
        </>
      )}
      {step === 2 && (
        <div className="d-flex justify-content-between mt-2">
          <a href="#" className="small" onClick={e => { e.preventDefault(); setStep(1); setError('') }}>
            Изменить email
          </a>
          <a href="#" className="small" onClick={e => { e.preventDefault(); handleRequest() }}>
            Отправить код ещё раз
          </a>
        </div>
      )}
    </Modal>
  )
}