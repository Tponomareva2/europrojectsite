'use client'
import React from 'react'
import { useApp } from '../context/AppContext'

export default function FloatingButtons() {
  const { showBackTop, openModal } = useApp()
  return (
    <div className="fixed-buttons">
      <button
        type="button"
        className="btn-floating btn-call"
        onClick={() => openModal('callback')}
        aria-label="Заказать звонок"
      >
        <i className="fas fa-phone-alt" />
      </button>
      {showBackTop && (
        <button
          type="button"
          className="btn-floating btn-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Наверх"
        >
          <i className="fas fa-arrow-up" />
        </button>
      )}
    </div>
  )
}