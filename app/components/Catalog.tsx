'use client'
import React from 'react'
import { PRODUCTS } from '../lib/data'
import { useApp } from '../context/AppContext'

export default function Catalog() {
  const { openProductModal, addToOrder, handleNavClick, session, openModal } = useApp()

  const handleOrderClick = (productName: string) => {
    addToOrder(productName)                 // сам покажет тост и не добавит для админа
    if (!session) { openModal('login'); return }
    if (session.role === 'admin') return    // секции #order у админа нет
    handleNavClick('order')
  }

  return (
    <section className="section bg-light" id="catalog">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="section-title">Каталог товаров</h2>
          <p className="text-muted mt-4">Широкий ассортимент материалов и оборудования</p>
        </div>

        <div className="row g-4">
          {PRODUCTS.map(p => (
            <div className="col-md-6 col-lg-4" key={p.id}>
              <div className="product-card">
                <div
                  className="product-image"
                  onClick={() => openProductModal(p)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') openProductModal(p) }}
                >
                  <img src={p.image} alt={p.name} />
                  <span className="product-badge">{p.category}</span>
                </div>

                <div className="product-content">
                  <h4
                    className="product-title"
                    onClick={() => openProductModal(p)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') openProductModal(p) }}
                  >
                    {p.name}
                  </h4>
                  <p className="product-desc">{p.desc}</p>

                  <div className="product-footer">
                    <div className="product-price">{p.price}</div>
                    <button
                      type="button"
                      className="product-btn"
                      onClick={() => handleOrderClick(p.name)}
                    >
                      <i className="fas fa-cart-plus"></i> Заказать
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}