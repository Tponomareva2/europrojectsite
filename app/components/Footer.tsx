'use client'
import React, { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'



export default function Footer() {
  const { handleNavClick, openModal } = useApp()
  return (
    <footer className="footer">
      <div className="container">
        {/* …unchanged… */}
        <hr className="mt-4 opacity-25" />
        <div className="text-center opacity-75">
          <p className="mb-0">
           <span>© 1998–2026</span> Европроект Групп. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  )
}