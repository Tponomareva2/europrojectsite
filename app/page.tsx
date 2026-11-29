'use client'
import React from 'react'
import { AppProvider } from './context/AppContext'
import Header from './components/Header'
import Hero from './components/Hero'
import About from './components/About'
import Catalog from './components/Catalog'
import Features from './components/Features'
import PriceList from './components/PriceList'
import OrderSection from './components/OrderSection'
import Reviews from './components/Reviews'
import Contacts from './components/Contacts'
import Footer from './components/Footer'
import ModalsRenderer from './components/ModalsRenderer'
import Toasts from './components/Toasts'
import FloatingButtons from './components/FloatingButtons'

export default function Home() {
  return (
    <AppProvider>
      <Header />
      <Hero />
      <About />
      <Catalog />
      <Features />
      <PriceList />
      <OrderSection />
      <Reviews />
      <Contacts />
      <Footer />
      <ModalsRenderer />
      <Toasts />
      <FloatingButtons />
    </AppProvider>
  )
}