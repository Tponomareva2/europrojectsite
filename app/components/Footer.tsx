'use client'
import React from 'react'
import { NAV_ITEMS } from '../lib/data'
import { useApp } from '../context/AppContext'

export default function Footer() {
  const { handleNavClick, openModal } = useApp()
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4 mb-4">
          {/* Бренд + соцсети */}
          <div className="col-lg-4 col-md-6">
            <div className="brand-text mb-3">
              <span className="brand-name">Европроект</span>
              <span className="brand-tag">Групп</span>
            </div>
            <p className="small opacity-75 mb-3">
              Ведущий поставщик материалов и оборудования для авторемонта,
              промышленности и строительства. На рынке более 28 лет.
            </p>
            <div className="d-flex gap-2">
              <a
                href="https://t.me/europroject"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
                aria-label="Telegram"
              >
                <i className="fab fa-telegram-plane" />
              </a>
              <a
                href="https://wa.me/74951234567"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
                aria-label="WhatsApp"
              >
                <i className="fab fa-whatsapp" />
              </a>
              <a
                href="https://vk.com/europroject"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
                aria-label="ВКонтакте"
              >
                <i className="fab fa-vk" />
              </a>
              <a
                href="https://www.youtube.com/@europroject"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
                aria-label="YouTube"
              >
                <i className="fab fa-youtube" />
              </a>
              <a
                href="https://www.instagram.com/europroject"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
                aria-label="Instagram"
              >
                <i className="fab fa-instagram" />
              </a>
            </div>
          </div>

          {/* Навигация */}
          <div className="col-lg-3 col-md-6">
            <h6 className="fw-bold mb-3">Навигация</h6>
            <ul className="list-unstyled small mb-0">
              {NAV_ITEMS.map(item => (
                <li key={item.id} className="mb-2">
                  <a
                    href={`#${item.id}`}
                    className="opacity-75 text-decoration-none footer-link"
                    onClick={e => { e.preventDefault(); handleNavClick(item.id) }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Контакты */}
          <div className="col-lg-3 col-md-6">
            <h6 className="fw-bold mb-3">Контакты</h6>
            <ul className="list-unstyled small mb-0">
              <li className="mb-2 d-flex gap-2">
                <i className="fas fa-map-marker-alt mt-1" />
                <span className="opacity-75">г. Омск, ул. Транспортная 4</span>
              </li>
              <li className="mb-2 d-flex gap-2">
                <i className="fas fa-phone mt-1" />
                <a href="tel:+74951234567" className="opacity-75 text-decoration-none footer-link">
                  +7 (495) 123-45-67
                </a>
              </li>
              <li className="mb-2 d-flex gap-2">
                <i className="fas fa-envelope mt-1" />
                <a href="mailto:info@europroject.ru" className="opacity-75 text-decoration-none footer-link">
                  info@europroject.ru
                </a>
              </li>
              <li className="mb-2 d-flex gap-2">
                <i className="fas fa-clock mt-1" />
                <span className="opacity-75">Пн–Пт: 9:00 — 18:00</span>
              </li>
            </ul>
          </div>

          {/* Документы */}
          <div className="col-lg-2 col-md-6">
            <h6 className="fw-bold mb-3">Документы</h6>
            <ul className="list-unstyled small mb-0">
              <li className="mb-2">
                <a
                  href="#"
                  className="opacity-75 text-decoration-none footer-link"
                  
                >
                  Политика обработки ПД
                </a>
              </li>
            </ul>
          </div>
        </div>

        <hr className="opacity-25" />

        <div className="text-center opacity-75">
          <p className="mb-0">
            <span>© 1998–{year}</span> Европроект Групп. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  )
}