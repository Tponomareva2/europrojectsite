'use client'
import React from 'react'
import { FEATURES } from '../lib/data'

export default function Features() {
  return (
    <section className="section" id="features">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="section-title">Наши преимущества</h2>
          <p className="text-muted mt-4">Почему клиенты выбирают нас</p>
        </div>
        <div className="row g-4">
          {FEATURES.map((f, i) => (
            <div className="col-md-4" key={i}>
              <div className="feature-card">
                <div className="feature-icon"><i className={f.icon}></i></div>
                <h5>{f.title}</h5>
                <p className="text-muted mb-0">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}