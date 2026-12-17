import { z } from 'zod'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const emailSchema = z
  .string().trim().toLowerCase().max(254)
  .refine(v => EMAIL_RE.test(v), 'Некорректный email')

export const phoneSchema = z
  .string()
  .transform(v => v.replace(/\D/g, ''))
  .refine(v => /^\d{11}$/.test(v), 'Телефон должен содержать 11 цифр')

export const nameSchema = z.string().trim().min(2, 'Имя минимум 2 символа').max(100)
export const passwordSchema = z.string().min(8, 'Пароль минимум 8 символов').max(128)

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
})

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
})

export const orderItemSchema = z.object({
  product: z.string().trim().min(1).max(200),
  quantity: z.coerce.number().int().min(1).max(100000),
})

export const orderSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.string().trim().min(1, 'Товар не указан').max(200),
        quantity: z.number().int().min(1, 'Количество минимум 1').max(100000),
      }),
    )
    .min(1, 'Добавьте хотя бы один товар')
    .max(100, 'Слишком много позиций'),
  city: z.string().trim().min(2, 'Укажите город').max(100).optional(),
  comment: z.string().max(1000).optional(),
})

export const statusSchema = z.enum([
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
])