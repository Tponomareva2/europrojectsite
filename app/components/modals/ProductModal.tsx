'use client'
import React from 'react'
import Modal from '../Modal'
import { useApp } from '../../context/AppContext'

export default function ProductModal() {
  const { selectedProduct, closeModal, addToOrder } = useApp()
  if (!selectedProduct) return null
  return (
    <Modal title={selectedProduct.name} size="lg" onClose={closeModal}>
      <div className="row g-4">
        <div className="col-md-6">
          <img src={selectedProduct.image} className="img-fluid rounded-3" alt={selectedProduct.name} />
        </div>
        <div className="col-md-6">
          <p className="text-muted">{selectedProduct.desc}</p>
          <p className="mb-2"><span className="badge bg-secondary">{selectedProduct.category}</span></p>
          <div className="product-price mb-3" style={{ fontSize: '1.4rem' }}>{selectedProduct.price}</div>
          <button className="btn-primary-custom btn-custom w-100" style={{ justifyContent: 'center' }}
                  onClick={() => { addToOrder(selectedProduct.name); closeModal() }}>
            <i className="fas fa-cart-plus"></i> Заказать
          </button>
        </div>
      </div>
    </Modal>
  )
}