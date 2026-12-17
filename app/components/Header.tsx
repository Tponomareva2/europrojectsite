'use client'
import React from 'react'
import { NAV_ITEMS } from '../lib/data'
import { useApp } from '../context/AppContext'

export default function Header() {
  const {
    scrolled, navbarOpen, setNavbarOpen, userMenuOpen, setUserMenuOpen,
    activeSection, session, authReady, handleNavClick, openModal, openCabinet,
    openAdminPanel, handleLogout,
  } = useApp()

  const navItems = NAV_ITEMS.filter(
    item => !(item.id === 'order' && session?.role === 'admin')
  )

  return (
    <nav className={`site-navbar ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="site-nav-inner">
        <a className="site-brand" href="#home"
           onClick={e => { e.preventDefault(); handleNavClick('home') }}>
          <div className="brand-text">
            <span className="brand-name">Европроект</span>
            <span className="brand-tag">Групп</span>
          </div>
        </a>

        <button
          type="button"
          className={`site-burger ${navbarOpen ? 'is-open' : ''}`}
          aria-label="Открыть меню"
          aria-expanded={navbarOpen}
          onClick={() => setNavbarOpen(v => !v)}
        >
          <span></span><span></span><span></span>
        </button>

        <div className={`site-menu ${navbarOpen ? 'is-open' : ''}`}>
          <ul className="site-nav-list">
            {navItems.map(item => (
              <li key={item.id} className="site-nav-item">
                <a
                  href={`#${item.id}`}
                  className={`site-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                  onClick={e => { e.preventDefault(); handleNavClick(item.id) }}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="site-nav-actions">
            {!authReady ? (
              <div className="user-avatar" aria-busy="true" title="Проверка сессии">
                <i className="fas fa-spinner fa-spin" />
              </div>
            ) : session ? (
              <div className="user-menu-container" onClick={e => e.stopPropagation()}>
                <button type="button" className="user-btn"
                        onClick={() => setUserMenuOpen(!userMenuOpen)}>
                  <div className="user-avatar">
                    {(session.name.charAt(0) || 'U').toUpperCase()}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{session.name.split(' ')[0] || 'Профиль'}</span>
                    <span className="user-role">{session.role === 'admin' ? 'Администратор' : 'Клиент'}</span>
                  </div>
                  <i className={`fas fa-chevron-down user-chevron ${userMenuOpen ? 'open' : ''}`}></i>
                </button>
                {userMenuOpen && (
                  <div className="user-dropdown">
                    <button className="dropdown-item-custom" onClick={openCabinet}>
                      <i className="fas fa-user-circle"></i><span>Личный кабинет</span>
                    </button>
                    {session.role === 'admin' && (
                      <button className="dropdown-item-custom" onClick={openAdminPanel}>
                        <i className="fas fa-shield-halved"></i><span>Админ-панель</span>
                      </button>
                    )}
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item-custom dropdown-item-danger" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt"></i><span>Выйти</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" className="btn-login" onClick={() => openModal('login')}>
                <i className="fas fa-user"></i><span>Войти</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}