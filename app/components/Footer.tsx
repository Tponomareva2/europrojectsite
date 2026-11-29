'use client'
import React from 'react'
import { useApp } from '../context/AppContext'

export default function Footer() {
  const { handleNavClick, openModal } = useApp()
  return (
    <footer className="footer">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 mb-4">
            <h3 className="h4">Европроект <span style={{ color: 'var(--accent)' }}>Групп</span></h3>
            <p className="opacity-75 mb-0">Энергия партнерства</p>
          </div>
          <div className="col-lg-4 mb-4">
            <h5>Быстрые ссылки</h5>
            <ul className="list-unstyled">
              <li><a href="#catalog" onClick={e => { e.preventDefault(); handleNavClick('catalog') }}
                     className="text-white text-decoration-none opacity-75">Каталог</a></li>
              <li><a href="#order" onClick={e => { e.preventDefault(); handleNavClick('order') }}
                     className="text-white text-decoration-none opacity-75">Заказать</a></li>
              <li><a href="#contacts" onClick={e => { e.preventDefault(); handleNavClick('contacts') }}
                     className="text-white text-decoration-none opacity-75">Контакты</a></li>
              <li><a href="#" onClick={e => { e.preventDefault(); openModal('privacy') }}
                     className="text-white text-decoration-none opacity-75">Политика обработки ПД</a></li>
            </ul>
          </div>
          <div className="col-lg-4">
            <h5>Мы в соцсетях</h5>
            <div>
              <a href="#" className="social-link" aria-label="ВКонтакте"><i className="fab fa-vk"></i></a>
              <a href="#" className="social-link" aria-label="WhatsApp"><i className="fab fa-whatsapp"></i></a>
            </div>
          </div>
        </div>
        <hr className="mt-4 opacity-25" />
        <div className="text-center opacity-75">
          <p className="mb-0">© 1998-2026 Европроект Групп. Все права защищены.</p>
        </div>
      </div>
    </footer>
  )
}