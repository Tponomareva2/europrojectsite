'use client'
import React, { useEffect, useRef } from 'react'

interface ModalProps {
  title: React.ReactNode
  size?: 'md' | 'lg' | 'xl'
  onClose: () => void
  children: React.ReactNode
}

export default function Modal({ title, size = 'md', onClose, children }: ModalProps) {
  const maxW = size === 'xl' ? '1140px' : size === 'lg' ? '800px' : '500px'

  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)

    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [])

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, .55)', zIndex: 1040 }}
      />

      <div
        style={{
          position: 'fixed', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          zIndex: 1050, padding: '20px', overflowY: 'auto',
          pointerEvents: 'none',
        }}
      >
        <div
          onClick={e => e.stopPropagation()}
          className="modal-content rounded-4"
          role="dialog"
          aria-modal="true"
          style={{
            maxWidth: maxW, width: '100%', maxHeight: '90vh', overflowY: 'auto',
            background: '#fff', pointerEvents: 'auto',
            boxShadow: 'var(--shadow-xl)',
          }}
        >
          <div className="modal-header border-0">
            <h5 className="modal-title">{title}</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Закрыть"
            ></button>
          </div>
          <div className="modal-body">{children}</div>
        </div>
      </div>
    </>
  )
}