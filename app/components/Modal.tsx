'use client'
import React from 'react'

interface ModalProps {
  title: React.ReactNode
  size?: 'md' | 'lg' | 'xl'
  onClose: () => void
  children: React.ReactNode
}

export default function Modal({ title, size = 'md', onClose, children }: ModalProps) {
  const maxW = size === 'xl' ? '1140px' : size === 'lg' ? '800px' : '500px'
  return (
    <>
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.5)', zIndex: 1040 }}
      />
      <div
        onClick={onClose}   /* ✅ теперь клик по фону закрывает */
        style={{
          position: 'fixed', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          zIndex: 1050, padding: '20px', overflowY: 'auto',
        }}
      >
        <div
          onClick={e => e.stopPropagation()}
          className="modal-content rounded-4"
          style={{ maxWidth: maxW, width: '100%', maxHeight: '90vh', overflowY: 'auto', background: '#fff' }}
        >
          <div className="modal-header border-0">
            <h5 className="modal-title">{title}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">{children}</div>
        </div>
      </div>
    </>
  )
}