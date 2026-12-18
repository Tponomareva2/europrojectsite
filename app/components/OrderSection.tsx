'use client'
import React, { useState } from 'react'
import { PRODUCTS } from '../lib/data'
import { useApp } from '../context/AppContext'
import { formatPhone } from '../lib/format'
import { getUnitPrice, formatRub, formatItemsTotal } from '../lib/price'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function OrderSection() {
  const {
    session,
    authReady,
    orderName, setOrderName,
    orderPhone, setOrderPhone,
    orderEmail, setOrderEmail,
    orderItems, addToOrder, removeFromOrder, updateOrderItemQuantity,
    orderCity, setOrderCity,
    orderComment, setOrderComment,
    orderAgree, setOrderAgree,
    orderSubmitting, handleOrder,
    orderFormOpen, openOrderForm, openModal,
    showToast,
  } = useApp()

  const [submitted, setSubmitted] = useState(false)
  const [nameBlurred, setNameBlurred] = useState(false)
  const [phoneBlurred, setPhoneBlurred] = useState(false)
  const [emailBlurred, setEmailBlurred] = useState(false)
  const [cityBlurred, setCityBlurred] = useState(false)
  const [addProduct, setAddProduct] = useState('')
  const [addQty, setAddQty] = useState<number | ''>(1)

  const phoneDigits = orderPhone.replace(/\D/g, '')
  const phoneValid = phoneDigits.length === 11

  const nameError = orderName.trim().length < 2
    ? 'Введите имя (минимум 2 символа)'
    : orderName.trim().length > 100
      ? 'Слишком длинное имя'
      : ''
  const phoneError = !phoneValid ? 'Введите телефон полностью (11 цифр)' : ''
  const emailError = !EMAIL_RE.test(orderEmail.trim()) ? 'Некорректный email' : ''
  const cityError = orderCity.trim().length < 2 ? 'Укажите город' : ''
  const itemsError = orderItems.length === 0 ? 'Добавьте хотя бы один товар' : ''
  const agreeError = !orderAgree ? 'Подтвердите согласие на обработку ПД' : ''

  const hasErrors = Boolean(
    nameError || phoneError || emailError || cityError || itemsError || agreeError
  )

  // Пока проверяется сессия — не показываем ни «войдите», ни форму:
  // иначе пользователь с валидной cookie на мгновение видит «Войдите в аккаунт»
  if (!authReady) return null

  if (session?.role === 'admin') return null

  // 1. Гость
  if (!session) {
    return (
      <section className="section" id="order">
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="section-title">Оформить заказ</h2>
            <p className="text-muted mt-4">Войдите в аккаунт, чтобы оформить заказ</p>
          </div>
          <div className="d-flex justify-content-center">
            <button
              type="button"
              className="btn-primary-custom btn-custom"
              onClick={() => openModal('login')}
              style={{ justifyContent: 'center' }}
            >
              <i className="fas fa-user" /> Войти
            </button>
          </div>
        </div>
      </section>
    )
  }

  // 2. Форма ещё не открыта
  if (!orderFormOpen) {
    return (
      <section className="section" id="order">
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="section-title">Оформить заказ</h2>
            <p className="text-muted mt-4">Заполните форму и наш менеджер свяжется с вами</p>
          </div>
          <div className="d-flex justify-content-center">
            <button
              type="button"
              className="btn-primary-custom btn-custom"
              onClick={openOrderForm}
              style={{ justifyContent: 'center' }}
            >
              <i className="fas fa-shopping-cart" /> Открыть форму заказа
            </button>
          </div>
        </div>
      </section>
    )
  }

  const handleAddProduct = () => {
    if (!addProduct) {
      showToast('Выберите товар', 'danger')
      return
    }
    const q = addQty === '' ? 1 : Number(addQty)
    if (!Number.isFinite(q) || !Number.isInteger(q) || q < 1 || q > 100000) {
      showToast('Количество должно быть целым числом от 1 до 100000', 'danger')
      return
    }
    addToOrder(addProduct, q)
    setAddProduct('')
    setAddQty(1)
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (hasErrors) {
      showToast(
        nameError ||
          phoneError ||
          emailError ||
          cityError ||
          itemsError ||
          agreeError ||
          'Проверьте форму',
        'danger'
      )
      return
    }

    const ok = await handleOrder(e)
    if (ok) {
      setSubmitted(false)
      setNameBlurred(false)
      setPhoneBlurred(false)
      setEmailBlurred(false)
      setCityBlurred(false)
    }
  }

  return (
    <section className="section" id="order">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="section-title">Оформить заказ</h2>
          <p className="text-muted mt-4">Заполните форму и наш менеджер свяжется с вами</p>
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="order-form-wrapper">
              <form onSubmit={onSubmit} noValidate>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ord-name">
                      Ваше имя <span className="text-danger">*</span>
                    </label>
                    <input
                      id="ord-name"
                      type="text"
                      className={`form-control-custom ${(submitted || nameBlurred) && nameError ? 'is-invalid' : ''}`}
                      value={orderName}
                      onChange={e => setOrderName(e.target.value)}
                      onBlur={() => setNameBlurred(true)}
                      required
                      maxLength={100}
                    />
                    {(submitted || nameBlurred) && nameError && (
                      <div className="text-danger small mt-1">{nameError}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ord-phone">
                      Телефон <span className="text-danger">*</span>
                    </label>
                    <div className="phone-input-wrapper">
                      <span className="phone-flag">🇷🇺</span>
                      <input
                        id="ord-phone"
                        type="tel"
                        className={`form-control-custom ${(submitted || phoneBlurred) && phoneError ? 'is-invalid' : ''}`}
                        value={orderPhone}
                        onChange={e => {
                          setOrderPhone(formatPhone(e.target.value))
                          setPhoneBlurred(false)
                        }}
                        onBlur={() => setPhoneBlurred(true)}
                        placeholder="+7 (___) ___-__-__"
                        required
                      />
                    </div>
                    <div aria-live="polite">
                      {orderPhone && (phoneValid || submitted || phoneBlurred) && (
                        <div className={`phone-validation ${phoneValid ? 'valid' : 'invalid'}`}>
                          {phoneValid ? '✓ Номер корректный' : phoneError}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ord-email">
                      Email <span className="text-danger">*</span>
                    </label>
                    <input
                      id="ord-email"
                      type="email"
                      className={`form-control-custom ${(submitted || emailBlurred) && emailError ? 'is-invalid' : ''}`}
                      value={orderEmail}
                      onChange={e => setOrderEmail(e.target.value)}
                      onBlur={() => setEmailBlurred(true)}
                      required
                      maxLength={254}
                    />
                    {(submitted || emailBlurred) && emailError && (
                      <div className="text-danger small mt-1">{emailError}</div>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label className="form-label" htmlFor="ord-city">
                      Город <span className="text-danger">*</span>
                    </label>
                    <input
                      id="ord-city"
                      type="text"
                      className={`form-control-custom ${(submitted || cityBlurred) && cityError ? 'is-invalid' : ''}`}
                      value={orderCity}
                      onChange={e => setOrderCity(e.target.value)}
                      onBlur={() => setCityBlurred(true)}
                      placeholder="Ваш город"
                      required
                      maxLength={100}
                    />
                    {(submitted || cityBlurred) && cityError && (
                      <div className="text-danger small mt-1">{cityError}</div>
                    )}
                  </div>

                  {/* Блок добавления товара */}
                  <div className="col-12">
                    <div className="row g-2 align-items-end">
                      <div className="col-md-7">
                        <label className="form-label" htmlFor="ord-add-product">
                          Добавить товар
                        </label>
                        <select
                          id="ord-add-product"
                          className="form-select-custom"
                          value={addProduct}
                          onChange={e => setAddProduct(e.target.value)}
                        >
                          <option value="">Выберите товар</option>
                          {PRODUCTS.map(p => (
                            <option key={p.id} value={p.name}>
                              {p.name} — {p.price}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-3">
                        <label className="form-label" htmlFor="ord-add-qty">
                          Кол-во
                        </label>
                        <input
                          id="ord-add-qty"
                          type="number"
                          className="form-control-custom"
                          min={1}
                          max={100000}
                          value={addQty}
                          onChange={e => {
                            const val = e.target.value
                            if (val === '') return setAddQty('')
                            const n = Number(val)
                            if (!Number.isFinite(n)) return
                            setAddQty(Math.min(100000, Math.max(1, Math.trunc(n))))
                          }}
                        />
                      </div>

                      <div className="col-md-2">
                        <button
                          type="button"
                          className="btn-primary-custom btn-custom w-100"
                          style={{ justifyContent: 'center' }}
                          onClick={handleAddProduct}
                        >
                          <i className="fas fa-plus" /> Добавить
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Товары в заказе */}
                  <div className="col-12">
                    <h6 className="fw-bold mb-2">Товары в заказе</h6>

                    {orderItems.length === 0 ? (
                      <div className="alert alert-light border small mb-2">
                        Корзина пуста. Добавьте товар выше.
                      </div>
                    ) : (
                      <div className="mb-2">
                        {orderItems.map(item => {
                          const prod = PRODUCTS.find(p => p.name === item.product)
                          const unit = getUnitPrice(item.product)
                          const subtotal = unit !== null ? unit * item.quantity : null

                          return (
                            <div
                              key={item.product}
                              className="d-flex align-items-center gap-2 mb-2 p-2 border rounded flex-wrap"
                            >
                              <div className="flex-grow-1" style={{ minWidth: 200 }}>
                                <div className="fw-semibold">{item.product}</div>
                                {prod && (
                                  <div className="small text-muted">
                                    {prod.category} — {prod.price}
                                  </div>
                                )}
                                <div className="small fw-semibold mt-1">
                                  Сумма: {subtotal !== null ? formatRub(subtotal) : 'По запросу'}
                                </div>
                              </div>

                              <input
                                type="number"
                                className="form-control-custom"
                                style={{ width: 90 }}
                                min={1}
                                max={100000}
                                value={item.quantity}
                                onChange={e => {
                                  const val = e.target.value
                                  if (val === '') return
                                  const n = Number(val)
                                  if (!Number.isFinite(n)) return
                                  updateOrderItemQuantity(
                                    item.product,
                                    Math.min(100000, Math.max(1, Math.trunc(n)))
                                  )
                                }}
                              />

                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => removeFromOrder(item.product)}
                                aria-label="Удалить товар"
                              >
                                <i className="fas fa-trash" />
                              </button>
                            </div>
                          )
                        })}

                        <div className="d-flex justify-content-end fw-bold mt-2">
                          Итого: {formatItemsTotal(orderItems)}
                        </div>
                      </div>
                    )}

                    {submitted && itemsError && (
                      <div className="text-danger small mb-2">{itemsError}</div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label" htmlFor="ord-comment">Комментарий</label>
                    <textarea
                      id="ord-comment"
                      className="form-control-custom"
                      rows={3}
                      value={orderComment}
                      onChange={e => setOrderComment(e.target.value)}
                      maxLength={1000}
                    />
                  </div>

                  <div className="col-12">
                    <div className="form-check">
                      <input
                        className={`form-check-input ${submitted && agreeError ? 'is-invalid' : ''}`}
                        type="checkbox"
                        id="orderAgree"
                        checked={orderAgree}
                        onChange={e => setOrderAgree(e.target.checked)}
                        required
                      />
                      <label className="form-check-label" htmlFor="orderAgree">
                        Я согласен на обработку <a
                          href="#"
                          className="text-decoration-underline"
                          onClick={e => { e.preventDefault(); openModal('privacy') }}
                        >
                          политикой обработки ПД
                        </a>  
                        <span className="text-danger">*</span>
                      </label>
                      {submitted && agreeError && (
                        <div className="text-danger small mt-1">{agreeError}</div>
                      )}
                    </div>
                  </div>

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn-primary-custom btn-custom w-100"
                      disabled={orderSubmitting}
                      style={{ justifyContent: 'center' }}
                    >
                      {orderSubmitting ? (
                        <>
                          <i className="fas fa-spinner fa-spin" /> Отправка...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-paper-plane" /> Отправить заказ
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}