'use client'
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { SessionUser, Product, ToastItem, ToastType, Order } from '../lib/types'
import { NAV_ITEMS } from '../lib/data'
import { getSession, saveSession, K_ORDERS, load, save } from '../lib/storage'
import { newId } from '../lib/security'
import { addLog } from '../lib/logs'
import { seedAdmin } from '../lib/auth'

interface AppContextValue {
  // session
  session: SessionUser | null
  setSession: (s: SessionUser | null) => void
  handleLogout: () => void

  // modals
  modal: string | null
  openModal: (name: string) => void
  closeModal: () => void

  // product modal
  selectedProduct: Product | null
  openProductModal: (p: Product) => void

  // toasts
  toasts: ToastItem[]
  showToast: (msg: string, type?: ToastType) => void

  // navigation / scroll
  scrolled: boolean
  activeSection: string
  navbarOpen: boolean
  setNavbarOpen: React.Dispatch<React.SetStateAction<boolean>>
  userMenuOpen: boolean
  setUserMenuOpen: React.Dispatch<React.SetStateAction<boolean>>
  showBackTop: boolean
  handleNavClick: (id: string) => void

  // cabinet / admin
  openCabinet: () => void
  openAdminPanel: () => void

  // order form
  orderName: string
  setOrderName: (v: string) => void
  orderPhone: string
  setOrderPhone: (v: string) => void
  orderEmail: string
  setOrderEmail: (v: string) => void
  orderProduct: string
  setOrderProduct: (v: string) => void
  orderQuantity: number | ''
  setOrderQuantity: (v: number | '') => void
  orderCity: string
  setOrderCity: (v: string) => void
  orderComment: string
  setOrderComment: (v: string) => void
  orderAgree: boolean
  setOrderAgree: (v: boolean) => void
  addToOrder: (productName: string) => void
  handleOrder: (e: React.FormEvent) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionUser | null>(null)
  const [modal, setModal] = useState<string | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [navbarOpen, setNavbarOpen] = useState(false)
  const [showBackTop, setShowBackTop] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  // order form
  const [orderName, setOrderName] = useState('')
  const [orderPhone, setOrderPhone] = useState('')
  const [orderEmail, setOrderEmail] = useState('')
  const [orderProduct, setOrderProduct] = useState('')
  const [orderQuantity, setOrderQuantity] = useState<number | ''>(1)
  const [orderCity, setOrderCity] = useState('')
  const [orderComment, setOrderComment] = useState('')
  const [orderAgree, setOrderAgree] = useState(false)

  /* ---------- init ---------- */
  useEffect(() => {
    (async () => {
      try { await seedAdmin() } catch (e) { console.error('seedAdmin:', e) }
      setSession(getSession())
    })()
  }, [])

  /* ---------- session → order form ---------- */
  useEffect(() => {
    if (session) {
      setOrderName(session.name || '')
      setOrderEmail(session.email || '')
      setOrderPhone(session.phone || '')
    } else {
      setOrderName('')
      setOrderEmail('')
      setOrderPhone('')
    }
  }, [session])

  /* ---------- close user menu on outside click ---------- */
  useEffect(() => {
    if (!userMenuOpen) return
    const handler = () => setUserMenuOpen(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [userMenuOpen])

  /* ---------- scroll spy ---------- */
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
      setShowBackTop(window.scrollY > 300)
      const scrollPos = window.scrollY + 120
      let current = 'home'
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id)
        if (el && el.offsetTop <= scrollPos) { current = NAV_ITEMS[i].id; break }
      }
      setActiveSection(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  /* ---------- helpers ---------- */
  const showToast = useCallback((msg: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t, { id, msg, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000)
  }, [])

  const openModal = useCallback((name: string) => {
    setModal(name); setUserMenuOpen(false); setNavbarOpen(false)
  }, [])

  const closeModal = useCallback(() => setModal(null), [])

  const handleNavClick = useCallback((sectionId: string) => {
    setNavbarOpen(false); setUserMenuOpen(false)
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActiveSection(sectionId)
  }, [])

  const handleLogout = useCallback(() => {
    if (session) addLog('logout', `Выход: ${session.email}`, session)
    saveSession(null); setSession(null); setUserMenuOpen(false); setModal(null)
    showToast('Вы вышли из аккаунта', 'info')
  }, [session, showToast])

  const openCabinet = useCallback(() => {
    if (!session) { openModal('login'); return }
    openModal('cabinet')
  }, [session, openModal])

  const openAdminPanel = useCallback(() => {
    if (!session || session.role !== 'admin') { showToast('Доступ запрещён', 'danger'); return }
    addLog('admin_open', `Открыта админ-панель: ${session.email}`, session)
    openModal('admin')
  }, [session, showToast, openModal])

  const openProductModal = useCallback((p: Product) => {
    setSelectedProduct(p); openModal('product')
  }, [openModal])

  /* ---------- order ---------- */
  const addToOrder = useCallback((productName: string) => {
    setOrderProduct(productName)
    showToast(`Товар "${productName}" добавлен в форму заказа`, 'success')
    setTimeout(() => document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' }), 100)
  }, [showToast])

  const handleOrder = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    const phoneDigits = orderPhone.replace(/\D/g, '')
    if (!orderName || !orderPhone || !orderEmail) return showToast('Заполните обязательные поля', 'danger')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orderEmail)) return showToast('Некорректный email', 'danger')
    if (phoneDigits.length !== 11) return showToast('Некорректный телефон', 'danger')
    if (!orderProduct) return showToast('Выберите товар', 'danger')
    if (orderQuantity === '' || !Number.isInteger(orderQuantity) || orderQuantity < 1) {
      return showToast('Количество должно быть целым числом ≥ 1', 'danger')
    }
    if (!orderAgree) return showToast('Подтвердите согласие', 'danger')

    const clientEmail = session ? session.email : orderEmail
    const orders = load<Order>(K_ORDERS)
    const order: Order = {
      id: newId(), clientEmail,
      name: orderName, phone: orderPhone, email: orderEmail,
      product: orderProduct, quantity: orderQuantity as number,
      city: orderCity, comment: orderComment,
      status: 'new', date: new Date().toISOString(),
      history: [{ status: 'new', date: new Date().toISOString(), by: session ? session.email : 'guest' }],
    }
    orders.push(order); save(K_ORDERS, orders)
    addLog('order_create', `Заказ №${order.id} (${orderProduct} × ${orderQuantity}) для ${clientEmail}`, session)
    showToast('Заказ оформлен! Менеджер свяжется.', 'success')

    setOrderName(session?.name || '')
    setOrderPhone(session?.phone || '')
    setOrderEmail(session?.email || '')
    setOrderProduct(''); setOrderQuantity(1); setOrderCity(''); setOrderComment(''); setOrderAgree(false)
  }, [session, orderName, orderPhone, orderEmail, orderProduct, orderQuantity, orderCity, orderComment, orderAgree, showToast])

  const value: AppContextValue = {
    session, setSession, handleLogout,
    modal, openModal, closeModal,
    selectedProduct, openProductModal,
    toasts, showToast,
    scrolled, activeSection, navbarOpen, setNavbarOpen,
    userMenuOpen, setUserMenuOpen, showBackTop, handleNavClick,
    openCabinet, openAdminPanel,
    orderName, setOrderName, orderPhone, setOrderPhone,
    orderEmail, setOrderEmail, orderProduct, setOrderProduct,
    orderQuantity, setOrderQuantity, orderCity, setOrderCity,
    orderComment, setOrderComment, orderAgree, setOrderAgree,
    addToOrder, handleOrder,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within <AppProvider>')
  return ctx
}