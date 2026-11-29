'use client'
import React from 'react'
import { useApp } from '../context/AppContext'
import LoginModal from './modals/LoginModal'
import RegisterModal from './modals/RegisterModal'
import CallbackModal from './modals/CallbackModal'
import ProductModal from './modals/ProductModal'
import CabinetModal from './modals/CabinetModal'
import AdminModal from './modals/AdminModal'
import ResetModal from './modals/ResetModal'
import PrivacyModal from './modals/PrivacyModal'

export default function ModalsRenderer() {
  const { modal, session } = useApp()
  switch (modal) {
    case 'login':    return <LoginModal />
    case 'register': return <RegisterModal />
    case 'callback': return <CallbackModal />
    case 'product':  return <ProductModal />
    case 'cabinet':  return session ? <CabinetModal /> : null
    case 'admin':    return session?.role === 'admin' ? <AdminModal /> : null
    case 'reset':    return <ResetModal />
    case 'privacy':  return <PrivacyModal />
    default:         return null
  }
}