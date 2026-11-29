'use client'
import React from 'react'
import { PRICELIST } from '../lib/data'

export default function PriceList() {
  return (
    <section className="section bg-light" id="pricelist">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="section-title">Прайс-лист</h2>
          <p className="text-muted mt-4">Актуальные цены на продукцию</p>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="price-table">
            <thead>
              <tr><th>Категория</th><th>Описание</th><th>Цена</th></tr>
            </thead>
            <tbody>
              {PRICELIST.map((p, i) => (
                <tr key={i}>
                  <td className="fw-bold">{p.category}</td>
                  <td>{p.desc}</td>
                  <td className="fw-bold text-primary">{p.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}