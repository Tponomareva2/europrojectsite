'use client'
import React from 'react'

export default function About() {
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <h2 className="section-title text-start d-inline-block">О компании</h2>
            <p className="mt-4">«Европроект Групп» — ведущий поставщик материалов и оборудования для авторемонта, промышленности и строительства. На рынке более 28 лет, мы зарекомендовали себя как надежный партнер для тысяч компаний по всей России.</p>
            <div className="row mt-4">
              <div className="col-6">
                <div className="h1 text-primary">40+</div>
                <p className="text-muted">Линий производства</p>
              </div>
              <div className="col-6">
                <div className="h1 text-primary">500+</div>
                <p className="text-muted">Партнеров по всей России</p>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <img src="https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?w=600"
                 alt="О компании" className="img-fluid rounded-4 shadow-lg" />
          </div>
        </div>
      </div>
    </section>
  )
}