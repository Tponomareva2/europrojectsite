'use client'
import React, { useEffect, useState } from 'react'
import { NAV_ITEMS } from '../lib/data'
import { useApp } from '../context/AppContext'

export default function Footer() {
  const { handleNavClick, openModal, session } = useApp()
  const [year, setYear] = useState<number | null>(null)

  useEffect(() => {
    setYear(new Date().getFullYear())
  }, [])

  const navItems = NAV_ITEMS.filter(
    item => !(item.id === 'order' && session?.role === 'admin')
  )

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
            <div className="d-flex gap-2">
              <a
                href="https://vk.ru/euro_project_group"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social"
                aria-label="ВКонтакте"
              >
                <i className="fab fa-vk" />
              </a>
            </div>
          </div>

          {/* Навигация */}
          <div className="col-lg-3 col-md-6">
            <h6 className="fw-bold mb-3">Навигация</h6>
            <ul className="list-unstyled small mb-0">
              {navItems.map(item => (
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
        </div>

        <hr className="opacity-25" />

        <div className="text-center opacity-75">
          <p className="mb-0">
            <span>© 1998–{year ?? 2026}</span> Европроект Групп. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  )
}