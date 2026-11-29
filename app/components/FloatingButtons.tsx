'use client'
import React from 'react'
import { useApp } from '../context/AppContext'

export default function FloatingButtons() {
  const { showBackTop, openModal } = useApp()
  return (
    <div className="fixed-buttons">
      <div className="btn-floating btn-call" onClick={() => openModal('callback')} title="Заказать звонок">
        <i className="fas fa-phone-alt"></i>
      </div>
      {showBackTop && (
        <div className="btn-floating btn-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} title="Наверх">
          <i className="fas fa-arrow-up"></i>
        </div>
      )}
    </div>
  )
}