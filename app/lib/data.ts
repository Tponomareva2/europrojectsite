import type { Product, StatusMeta } from './types'

export const NAV_ITEMS = [
  { id: 'home', label: 'Главная' },
  { id: 'about', label: 'О нас' },
  { id: 'catalog', label: 'Каталог' },
  { id: 'features', label: 'Преимущества' },
  { id: 'pricelist', label: 'Прайс' },
  { id: 'order', label: 'Заказ' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'contacts', label: 'Контакты' },
] as const

export const PRODUCTS: Product[] = [
  { id: 1, name: 'Абразивные материалы', desc: 'Высококачественные абразивы для шлифовки и полировки металла и ЛКП.', price: 'от 500 ₽/упак', image: '/img/abrasive_materials.jpg',category: "материалы"},
  { id: 2, name: 'Материалы для покраски', desc: 'Красители, грунтовки, лаки и добавки для профессиональной покраски автомобилей.', price: 'от 800 ₽/канистра', image: '/img/painting_materials.jpg',category: "материалы"},
  { id: 3, name: 'Автохимия', desc: 'Профессиональные средства для мойки, очистки и защиты кузова.', price: 'от 300 ₽/бутылка', image: '/img/auto_chemistry.jpg',,category: "материалы"},
  { id: 4, name: 'Средства защиты', desc: 'Спецодежда, очки, перчатки и респираторы для безопасной работы.', price: 'от 100 ₽/шт', image: '/img/individual_protection.jpg',category: "СИЗ"},
  { id: 5, name: 'Инструменты', desc: 'Полировальные машинки, шлифмашинки и ручной инструмент.', price: 'от 1500 ₽/комплект', image: '/img/masking_materials.jpg',category: "Инструменты"},
  { id: 6, name: 'Оборудование', desc: 'Профессиональное оборудование для покраски и автосервиса.', price: 'По запросу', image: '/img/equipment.jpg',category: "Оборудование"},
]

export const FEATURES = [
  { icon: 'fas fa-truck-fast', title: 'Быстрая доставка', desc: 'Доставка по всей России' },
  { icon: 'fas fa-medal', title: 'Гарантия качества', desc: 'Вся продукция сертифицирована' },
  { icon: 'fas fa-headset', title: 'Поддержка 24/7', desc: 'Консультации специалистов' },
  { icon: 'fas fa-hand-holding-usd', title: 'Гибкие цены', desc: 'Система скидок' },
  { icon: 'fas fa-boxes', title: 'Ассортимент', desc: 'Более 140 000 позиций' },
  { icon: 'fas fa-chart-line', title: 'Опыт 28 лет', desc: 'Стабильность' },
]

export const PRICELIST = [
  { category: 'Абразивные материалы', desc: 'Листы, круги', price: 'от 500 ₽' },
  { category: 'Материалы для покраски', desc: 'Краски, лаки', price: 'от 800 ₽' },
  { category: 'Автохимия', desc: 'Шампуни, полироли', price: 'от 300 ₽' },
  { category: 'Вклейка стекол', desc: 'Услуга установки', price: 'от 3000 ₽' },
  { category: 'Средства защиты', desc: 'Перчатки, очки', price: 'от 100 ₽' },
  { category: 'Инструменты', desc: 'Полировальные машинки', price: 'от 1500 ₽' },
]

export const REVIEWS = [
  { name: 'Александр Петров', avatar: 'https://randomuser.me/api/portraits/men/1.jpg', rating: 5, text: 'Отличная компания! Всегда в наличии, доставка вовремя.', date: '15 ноября 2025' },
  { name: 'Елена Морозова', avatar: 'https://randomuser.me/api/portraits/women/1.jpg', rating: 5, text: 'Помогли подобрать оборудование под наши задачи.', date: '10 октября 2025' },
  { name: 'Дмитрий Смирнов', avatar: 'https://randomuser.me/api/portraits/men/2.jpg', rating: 4, text: 'Хороший ассортимент, конкурентные цены.', date: '28 сентября 2025' },
]

export const STATUSES: Record<string, StatusMeta> = {
  new:         { label: 'Новый',       cls: 'status-new' },
  confirmed:   { label: 'Подтверждён', cls: 'status-confirmed' },
  in_progress: { label: 'В работе',    cls: 'status-in_progress' },
  completed:   { label: 'Выполнен',    cls: 'status-completed' },
  cancelled:   { label: 'Отменён',     cls: 'status-cancelled' },
}

export const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  new:         ['confirmed', 'cancelled'],
  confirmed:   ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed:   [],
  cancelled:   [],
}