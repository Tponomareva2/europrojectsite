'use client'
import React from 'react'

export default function Contacts() {
  return (
    <section className="section" id="contacts">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="section-title">Контакты</h2>
          <p className="text-muted mt-4">Свяжитесь с нами любым удобным способом</p>
        </div>
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="contact-info">
              <div className="contact-item">
                <div className="contact-icon"><i className="fas fa-map-marker-alt"></i></div>
                <div><strong>Адрес</strong><br />г. Омск, ул. Транспортная 4</div>
              </div>
              <div className="contact-item">
                <div className="contact-icon"><i className="fas fa-phone"></i></div>
                <div><strong>Телефон</strong><br />+7 (495) 123-45-67</div>
              </div>
              <div className="contact-item">
                <div className="contact-icon"><i className="fas fa-envelope"></i></div>
                <div><strong>Email</strong><br />info@europroject.ru</div>
              </div>
              <div className="contact-item">
                <div className="contact-icon"><i className="fas fa-clock"></i></div>
                <div><strong>Режим работы</strong><br />Пн-Пт: 9:00 - 18:00</div>
              </div>
            </div>
          </div>
          <div className="col-lg-7">
            <div className="contact-info p-0 overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2291.186445780195!2d73.42306467674541!3d54.95229017279835!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x43aafe73fa655735%3A0x5a0f6ac06ef0e077!2z0JXRgNC-0L_RgNC-0LXQutGCINCT0YDRg9C_0L8!5e0!3m2!1sru!2sru!4v1715696169095!5m2!1sru!2sru"
                width="100%" height="350" style={{ border: 0 }} allowFullScreen loading="lazy"
                title="Карта офиса"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}