'use client'
import React from 'react'
import { useApp } from '../context/AppContext'

export default function Toasts() {
  const { toasts } = useApp()
  return (
    <div className="toast-container">
      {toasts.map(t => {
        const color = t.type === 'success' ? '#28A745' : t.type === 'info' ? '#0D6EFD' : '#DC3545'
        const icon = t.type === 'success' ? 'fa-check-circle' : t.type === 'info' ? 'fa-info-circle' : 'fa-exclamation-circle'
        return (
          <div key={t.id} className="toast-notification" style={{ borderLeft: `4px solid ${color}` }}>
            <div className="d-flex align-items-center gap-2">
              <i className={`fas ${icon}`} style={{ color }}></i>
              <span>{t.msg}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}