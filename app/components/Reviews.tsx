'use client'
import React from 'react'
import { REVIEWS } from '../lib/data'

export default function Reviews() {
  return (
    <section className="section bg-light" id="reviews">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="section-title">Отзывы клиентов</h2>
          <p className="text-muted mt-4">Что говорят о нас</p>
        </div>
        <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: '10px' }}>
          {REVIEWS.map((r, i) => (
            <div key={i} style={{ flex: '0 0 auto', width: 'calc((100% - 40px) / 3)', minWidth: '280px', scrollSnapAlign: 'start' }}>
              <div className="review-card h-100">
                <div className="d-flex gap-3 align-items-center mb-3">
                  <img src={r.avatar} className="review-avatar" alt={r.name} />
                  <div>
                    <h5 className="mb-0" style={{ fontWeight: 700 }}>{r.name}</h5>
                    <div className="review-rating">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                  </div>
                </div>
                <p>"{r.text}"</p>
                <small className="text-muted">{r.date}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}