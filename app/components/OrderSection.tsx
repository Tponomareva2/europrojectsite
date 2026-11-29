'use client'
import React from 'react'
import { PRODUCTS } from '../lib/data'
import { formatPhone } from '../lib/security'
import { useApp } from '../context/AppContext'

export default function OrderSection() {
  const {
    orderName, setOrderName, orderPhone, setOrderPhone,
    orderEmail, setOrderEmail, orderProduct, setOrderProduct,
    orderQuantity, setOrderQuantity, orderCity, setOrderCity,
    orderComment, setOrderComment, orderAgree, setOrderAgree,
    handleOrder,
  } = useApp()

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
              <form onSubmit={handleOrder} noValidate>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Ваше имя <span className="text-danger">*</span></label>
                    <input type="text" className="form-control-custom"
                           value={orderName} onChange={e => setOrderName(e.target.value)} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Телефон <span className="text-danger">*</span></label>
                    <div className="phone-input-wrapper">
                      <span className="phone-flag">🇷🇺</span>
                      <input type="tel" className="form-control-custom"
                             value={orderPhone}
                             onChange={e => setOrderPhone(formatPhone(e.target.value))}
                             placeholder="+7 (___) ___-__-__" required />
                    </div>
                    {orderPhone && (
                      <div className={`phone-validation ${orderPhone.replace(/\D/g, '').length === 11 ? 'valid' : 'invalid'}`}>
                        {orderPhone.replace(/\D/g, '').length === 11
                          ? '✓ Номер корректный'
                          : 'Введите полный номер (11 цифр, начиная с +7)'}
                      </div>
                    )}
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email <span className="text-danger">*</span></label>
                    <input type="email" className="form-control-custom"
                           value={orderEmail} onChange={e => setOrderEmail(e.target.value)} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Товар <span className="text-danger">*</span></label>
                    <select className="form-select-custom" value={orderProduct}
                            onChange={e => setOrderProduct(e.target.value)} required>
                      <option value="">Выберите товар</option>
                      {PRODUCTS.map(p => (
                        <option key={p.id} value={p.name}>{p.name} - {p.price}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Количество</label>
                    <input type="number" className="form-control-custom"
                           value={orderQuantity}
                           onChange={e => setOrderQuantity(e.target.value === '' ? '' : +e.target.value)}
                           min="1" step="1" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Город</label>
                    <input type="text" className="form-control-custom"
                           value={orderCity} onChange={e => setOrderCity(e.target.value)}
                           placeholder="Ваш город" />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Комментарий</label>
                    <textarea className="form-control-custom" rows={3}
                              value={orderComment} onChange={e => setOrderComment(e.target.value)} />
                  </div>
                  <div className="col-12">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="orderAgree"
                             checked={orderAgree} onChange={e => setOrderAgree(e.target.checked)} required />
                      <label className="form-check-label" htmlFor="orderAgree">
                        Я согласен на обработку персональных данных <span className="text-danger">*</span>
                      </label>
                    </div>
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn-primary-custom btn-custom w-100"
                            style={{ justifyContent: 'center' }}>
                      <i className="fas fa-paper-plane"></i> Отправить заказ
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