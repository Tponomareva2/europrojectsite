'use client'
import React, {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from 'react'
import { NAV_ITEMS, PRODUCTS } from '../lib/data'
import { api } from '../lib/client/api'
import type { SessionUser, Product, ToastItem, ToastType } from '../lib/types'

type OrderItemState = { product: string; quantity: number }

interface Ctx {
  session: SessionUser | null
  authReady: boolean
  setSession: (u: SessionUser | null) => void
  refreshSession: () => Promise<SessionUser | null>
  handleLogout: () => Promise<void>

  modal: string | null
  openModal: (name: string) => void
  closeModal: () => void
  selectedProduct: Product | null
  openProductModal: (p: Product) => void

  toasts: ToastItem[]
  showToast: (msg: string, type?: ToastType) => void

  scrolled: boolean
  activeSection: string
  navbarOpen: boolean
  setNavbarOpen: React.Dispatch<React.SetStateAction<boolean>>
  userMenuOpen: boolean
  setUserMenuOpen: React.Dispatch<React.SetStateAction<boolean>>
  showBackTop: boolean
  handleNavClick: (id: string) => void

  openCabinet: () => void
  openAdminPanel: () => void

  orderName: string; setOrderName: (v: string) => void
  orderPhone: string; setOrderPhone: (v: string) => void
  orderEmail: string; setOrderEmail: (v: string) => void

  orderItems: OrderItemState[]
  addToOrder: (productName: string, quantity?: number) => void
  removeFromOrder: (productName: string) => void
  updateOrderItemQuantity: (productName: string, quantity: number) => void
  clearOrderItems: () => void

  orderCity: string; setOrderCity: (v: string) => void
  orderComment: string; setOrderComment: (v: string) => void
  orderAgree: boolean; setOrderAgree: (v: boolean) => void
  orderSubmitting: boolean
  orderFormOpen: boolean
  openOrderForm: () => void
  handleOrder: (e: React.FormEvent) => Promise<boolean>
}

const AppCtx = createContext<Ctx | null>(null)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const digits = (s: string) => s.replace(/\D/g, '')

// Высота фиксированного хедера для offset при скролле к секциям
const HEADER_OFFSET = 80

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SessionUser | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [modal, setModal] = useState<string | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [navbarOpen, setNavbarOpen] = useState(false)
  const [showBackTop, setShowBackTop] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  const [orderName, setOrderName] = useState('')
  const [orderPhone, setOrderPhone] = useState('')
  const [orderEmail, setOrderEmail] = useState('')
  const [orderItems, setOrderItems] = useState<OrderItemState[]>([])
  const [orderCity, setOrderCity] = useState('')
  const [orderComment, setOrderComment] = useState('')
  const [orderAgree, setOrderAgree] = useState(false)
  const [orderSubmitting, setOrderSubmitting] = useState(false)
  const [orderFormOpen, setOrderFormOpen] = useState(false)

  const toastTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())
  const toastId = useRef(0)
  // Ref-гард от двойного сабмита (state не успевает обновиться до второго клика)
  const orderSubmittingRef = useRef(false)

  const showToast = useCallback((msg: string, type: ToastType = 'success') => {
    toastId.current++
    const id = toastId.current
    setToasts(t => [...t, { id, msg, type }])
    const tm = setTimeout(() => {
      setToasts(t => t.filter(x => x.id !== id))
      toastTimers.current.delete(id)
    }, 4000)
    toastTimers.current.set(id, tm)
  }, [])

  const refreshSession = useCallback(async (): Promise<SessionUser | null> => {
    try {
      const res = await api.me()
      if (res.success) {
        setSession(res.value)
        setAuthReady(true)
        return res.value
      }
      console.warn('[auth] refreshSession failed:', res.error)
      if (res.error !== 'Ошибка сети' && res.error !== 'Сервер временно недоступен') {
        setSession(null)
      }
      setAuthReady(true)
      return null
    } catch (e) {
      console.error('[refreshSession]', e)
      setAuthReady(true)
      return null
    }
  }, [])

  useEffect(() => { refreshSession() }, [refreshSession])

  useEffect(() => {
    if (!userMenuOpen) return
    const h = () => setUserMenuOpen(false)
    document.addEventListener('click', h)
    return () => document.removeEventListener('click', h)
  }, [userMenuOpen])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
      setShowBackTop(window.scrollY > 300)
      const pos = window.scrollY + HEADER_OFFSET + 20
      let cur = 'home'
      for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
        const el = document.getElementById(NAV_ITEMS[i].id)
        if (!el) continue
        // offsetTop считается от offsetParent, а не от документа — используем
        // getBoundingClientRect для корректного абсолютного положения
        const top = el.getBoundingClientRect().top + window.scrollY
        if (top <= pos) { cur = NAV_ITEMS[i].id; break }
      }
      setActiveSection(cur)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const timers = toastTimers.current
    return () => { timers.forEach(t => clearTimeout(t)); timers.clear() }
  }, [])

  const openModal = useCallback((n: string) => {
    setModal(n); setUserMenuOpen(false); setNavbarOpen(false)
  }, [])
  const closeModal = useCallback(() => setModal(null), [])

  const handleNavClick = useCallback((id: string) => {
    setNavbarOpen(false)
    setUserMenuOpen(false)
    if (id === 'order') setOrderFormOpen(true)

    const el = document.getElementById(id)
    if (el) {
      // block: 'start' прилипает к y=0 под фиксированный хедер — учитываем offset
      const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    }
    setActiveSection(id)
  }, [])

  const openOrderForm = useCallback(() => setOrderFormOpen(true), [])

  const handleLogout = useCallback(async () => {
    try {
      await api.logout()
    } catch (err) {
      // Сеть/сервер могли не ответить — всё равно чистим локальное состояние,
      // иначе пользователь «застрянет» в залогиненном виде без возможности выйти
      console.error('[handleLogout]', err)
    } finally {
      setSession(null)
      setUserMenuOpen(false)
      setModal(null)
      setSelectedProduct(null)
      setOrderFormOpen(false)
      setOrderName(''); setOrderPhone(''); setOrderEmail('')
      setOrderItems([]); setOrderCity(''); setOrderComment(''); setOrderAgree(false)
      showToast('Вы вышли из аккаунта', 'info')
    }
  }, [showToast])

  const openCabinet = useCallback(() => {
    if (!session) return openModal('login')
    openModal('cabinet')
  }, [session, openModal])

  const openAdminPanel = useCallback(() => {
    if (session?.role !== 'admin') {
      showToast('Доступ запрещён', 'danger'); return
    }
    openModal('admin')
  }, [session, showToast, openModal])

  const openProductModal = useCallback((p: Product) => {
    setSelectedProduct(p); openModal('product')
  }, [openModal])

  const addToOrder = useCallback((name: string, quantity = 1) => {
    if (session?.role === 'admin') {
      showToast('Оформление заказа недоступно для администратора', 'info'); return
    }
    if (!PRODUCTS.some(p => p.name === name)) {
      showToast('Товар не найден', 'danger'); return
    }
    const qty = Number.isFinite(quantity)
      ? Math.min(100000, Math.max(1, Math.trunc(quantity)))
      : 1

    setOrderItems(prev => {
      const idx = prev.findIndex(i => i.product === name)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = {
          ...next[idx],
          quantity: Math.min(100000, next[idx].quantity + qty),
        }
        return next
      }
      return [...prev, { product: name, quantity: qty }]
    })

    if (session) showToast(`Товар «${name}» добавлен в заказ`, 'success')
  }, [session, showToast])

  const removeFromOrder = useCallback((name: string) => {
    setOrderItems(prev => prev.filter(i => i.product !== name))
  }, [])

  const updateOrderItemQuantity = useCallback((name: string, qty: number) => {
    const normalized = Number.isFinite(qty)
      ? Math.min(100000, Math.max(1, Math.trunc(qty)))
      : 1
    setOrderItems(prev =>
      prev.map(i => (i.product === name ? { ...i, quantity: normalized } : i))
    )
  }, [])

  const clearOrderItems = useCallback(() => setOrderItems([]), [])

  useEffect(() => {
    if (session) {
      setOrderName(prev => prev || session.name || '')
      setOrderEmail(prev => prev || session.email || '')
      setOrderPhone(prev => prev || session.phone || '')
    }
  }, [session])

  const handleOrder = useCallback(async (e: React.FormEvent): Promise<boolean> => {
    e.preventDefault()

    // Гард от двойного сабмита через ref — state обновляется асинхронно,
    // и два быстрых клика/Enter могут оба пройти проверку `if (orderSubmitting)`
    if (orderSubmittingRef.current) return false

    if (session?.role === 'admin') {
      showToast('Оформление заказа недоступно для администратора', 'info'); return false
    }
    if (!session) {
      showToast('Войдите, чтобы оформить заказ', 'danger'); openModal('login'); return false
    }

    if (orderName.trim().length < 2) {
      showToast('Введите имя (минимум 2 символа)', 'danger'); return false
    }
    if (digits(orderPhone).length !== 11) {
      showToast('Введите полный телефон (11 цифр)', 'danger'); return false
    }
    if (!EMAIL_RE.test(orderEmail.trim())) {
      showToast('Некорректный email', 'danger'); return false
    }
    if (orderCity.trim().length < 2) {
      showToast('Укажите город', 'danger'); return false
    }
    if (orderItems.length === 0) {
      showToast('Добавьте хотя бы один товар в заказ', 'danger'); return false
    }

    for (const it of orderItems) {
      if (!PRODUCTS.some(p => p.name === it.product)) {
        showToast(`Товар «${it.product}» не найден`, 'danger'); return false
      }
      if (!Number.isInteger(it.quantity) || it.quantity < 1 || it.quantity > 100000) {
        showToast('Некорректное количество товара', 'danger'); return false
      }
    }

    if (!orderAgree) {
      showToast('Подтвердите согласие', 'danger'); return false
    }

    // Снимок отправляемых товаров: пользователь может успеть что-то добавить,
    // пока летит запрос. По успеху чистим только отправленное — новые позиции
    // остаются в корзине и не теряются
    const submittedSnapshot = orderItems.map(it => ({ ...it }))
    const submittedProducts = new Set(submittedSnapshot.map(i => i.product))

    orderSubmittingRef.current = true
    setOrderSubmitting(true)
    try {
      const res = await api.createOrder({
        items: submittedSnapshot.map(it => ({
          product: it.product,
          quantity: it.quantity,
        })),
        city: orderCity.trim(),
        comment: orderComment.trim(),
      })

      if (!res.success) {
        showToast(res.error, 'danger')
        return false
      }

      showToast('Заказ оформлен! Менеджер свяжется.', 'success')

      // Удаляем из корзины только отправленные позиции; если пользователь
      // успел добавить/изменить что-то во время отправки — это сохранится
      setOrderItems(prev => prev.filter(i => !submittedProducts.has(i.product)))
      setOrderCity('')
      setOrderComment('')
      setOrderAgree(false)

      return true
    } catch (err) {
      console.error('[handleOrder]', err)
      showToast('Ошибка сети. Попробуйте ещё раз.', 'danger')
      return false
    } finally {
      orderSubmittingRef.current = false
      setOrderSubmitting(false)
    }
  }, [
    session, orderName, orderPhone, orderEmail, orderItems,
    orderCity, orderComment, orderAgree, orderSubmitting,
    showToast, openModal,
  ])

  const value = useMemo<Ctx>(() => ({
    session, authReady, setSession, refreshSession, handleLogout,
    modal, openModal, closeModal, selectedProduct, openProductModal,
    toasts, showToast, scrolled, activeSection, navbarOpen, setNavbarOpen,
    userMenuOpen, setUserMenuOpen, showBackTop, handleNavClick,
    openCabinet, openAdminPanel,
    orderName, setOrderName, orderPhone, setOrderPhone,
    orderEmail, setOrderEmail,
    orderItems, addToOrder, removeFromOrder, updateOrderItemQuantity, clearOrderItems,
    orderCity, setOrderCity, orderComment, setOrderComment,
    orderAgree, setOrderAgree, orderSubmitting, orderFormOpen,
    openOrderForm, handleOrder,
  }), [
    session, authReady, setSession, refreshSession, handleLogout, modal, openModal, closeModal,
    selectedProduct, openProductModal, toasts, showToast, scrolled, activeSection,
    navbarOpen, setNavbarOpen, userMenuOpen, setUserMenuOpen, showBackTop, handleNavClick,
    openCabinet, openAdminPanel,
    orderName, setOrderName, orderPhone, setOrderPhone,
    orderEmail, setOrderEmail,
    orderItems, addToOrder, removeFromOrder, updateOrderItemQuantity, clearOrderItems,
    orderCity, setOrderCity, orderComment, setOrderComment,
    orderAgree, setOrderAgree, orderSubmitting, orderFormOpen,
    openOrderForm, handleOrder,
  ])

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp(): Ctx {
  const v = useContext(AppCtx)
  if (!v) throw new Error('useApp must be used within <AppProvider>')
  return v
}