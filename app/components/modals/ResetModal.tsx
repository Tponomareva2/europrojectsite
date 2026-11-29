'use client'
import React, { useState } from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'
import { K_USERS, K_RESET, load, save } from '../../lib/storage'
import { hashPassword } from '../../lib/auth'
import { addLog } from '../../lib/logs'
import { isCryptoAvailable } from '../../lib/security'
import type { User } from '../../lib/types'

export default function ResetModal() {
  const { closeModal, openModal, showToast } = useApp()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [pwd, setPwd] = useState('')
  const [pwd2, setPwd2] = useState('')
  const [info, setInfo] = useState('')

  const handleRequest = () => {
    const e = email.trim().toLowerCase()
    if (!e) return showToast('Введите email', 'danger')
    const users = load<User>(K_USERS)
    if (!users.find(u => u.email === e)) return showToast('Пользователь не найден', 'danger')
    const c = String(Math.floor(100000 + Math.random() * 900000))
    let codes: Record<string, { code: string; expires: number }> = {}
    try { codes = JSON.parse(localStorage.getItem(K_RESET) || '{}') } catch { codes = {} }
    codes[e] = { code: c, expires: Date.now() + 15 * 60 * 1000 }
    try { localStorage.setItem(K_RESET, JSON.stringify(codes)) } catch (err) { console.error(err) }
    setInfo(`Письмо с кодом отправлено на ${e}. Демо-режим: ваш код ${c}`)
    setStep(2)
    addLog('password_reset_requested', e)
  }

  const handleConfirm = async () => {
    const e = email.trim().toLowerCase()
    if (!code || !pwd) return showToast('Заполните все поля', 'danger')
    if (pwd.length < 6) return showToast('Пароль минимум 6 символов', 'danger')
    if (pwd !== pwd2) return showToast('Пароли не совпадают', 'danger')
    if (!isCryptoAvailable()) return showToast('Требуется HTTPS', 'danger')
    try {
      let codes: Record<string, { code: string; expires: number }> = {}
      try { codes = JSON.parse(localStorage.getItem(K_RESET) || '{}') } catch { codes = {} }
      const rec = codes[e]
      if (!rec || rec.code !== code) return showToast('Неверный код', 'danger')
      if (Date.now() > rec.expires) return showToast('Код истёк', 'danger')
      const users = load<User>(K_USERS)
      const user = users.find(u => u.email === e)
      if (!user) return showToast('Пользователь не найден', 'danger')
      const { hash, salt } = await hashPassword(pwd)
      user.passwordHash = hash; user.salt = salt
      save(K_USERS, users)
      delete codes[e]
      try { localStorage.setItem(K_RESET, JSON.stringify(codes)) } catch (err) { console.warn(err) }
      addLog('password_reset_success', e)
      showToast('Пароль изменён. Войдите.', 'success')
      openModal('login')
    } catch (err) {
      console.error(err); showToast('Ошибка смены пароля. Попробуйте позже.', 'danger')
    }
  }

  return (
    <Modal title="Восстановление пароля" onClose={closeModal}>
      {step === 1 ? (
        <>
          <p className="small text-muted">Введите email, привязанный к аккаунту.</p>
          <input type="email" className="form-control-custom mb-3" value={email}
                 onChange={e => setEmail(e.target.value)} placeholder="Email" />
          <button className="btn-primary-custom btn-custom w-100"
                  onClick={handleRequest} style={{ justifyContent: 'center' }}>
            Получить код
          </button>
        </>
      ) : (
        <>
          <div className="alert alert-info small">{info}</div>
          <input type="text" className="form-control-custom mb-2" value={code}
                 onChange={e => setCode(e.target.value)} placeholder="Код из письма" />
          <input type="password" className="form-control-custom mb-2" value={pwd}
                 onChange={e => setPwd(e.target.value)} placeholder="Новый пароль (мин. 6)" />
          <input type="password" className="form-control-custom mb-3" value={pwd2}
                 onChange={e => setPwd2(e.target.value)} placeholder="Повторите пароль" />
          <button className="btn-primary-custom btn-custom w-100"
                  onClick={handleConfirm} style={{ justifyContent: 'center' }}>
            Сменить пароль
          </button>
        </>
      )}
    </Modal>
  )
}