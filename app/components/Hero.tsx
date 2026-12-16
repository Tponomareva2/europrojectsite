'use client'
import React from 'react'
import { useApp } from '../context/AppContext'

export default function Hero() {
  const { handleNavClick, session } = useApp()
  return (
    <section className="hero" id="home">
      <div className="container">
        <div className="hero-content text-center">
          <div className="hero-badge"><i className="fas fa-award"></i> 28 лет на рынке</div>
          <h1 className="hero-title">Энергия <span className="accent">партнерства</span></h1>
          <p className="hero-subtitle">
            Ведущий поставщик материалов и оборудования для авторемонта, промышленности и строительства
          </p>
          <div className="hero-cta">
            {session?.role !== 'admin' && (
              <a href="#order" onClick={e => { e.preventDefault(); handleNavClick('order') }}
                 className="btn-custom btn-primary-custom">
                <i className="fas fa-shopping-cart"></i> Сделать заказ
              </a>
            )}
            <a href="#catalog" onClick={e => { e.preventDefault(); handleNavClick('catalog') }}
               className="btn-custom btn-outline-custom">
              <i className="fas fa-th-large"></i> Каталог товаров
            </a>
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><div className="hero-stat-value">28+</div><div className="hero-stat-label">лет на рынке</div></div>
          <div className="hero-stat"><div className="hero-stat-value">500+</div><div className="hero-stat-label">партнеров</div></div>
          <div className="hero-stat"><div className="hero-stat-value">140k+</div><div className="hero-stat-label">позиций</div></div>
        </div>
      </div>
    </section>
  )
}