import { NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'

export class HttpError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export function ok<T>(value: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, value }, init)
}

export function fail(error: string, status = 400) {
  return NextResponse.json({ success: false, error }, { status })
}

export function handleApiError(e: unknown) {
  if (e instanceof ZodError) {
    return fail(e.issues[0]?.message || 'Некорректные данные', 422)
  }
  if (e instanceof HttpError) {
    return fail(e.message, e.status)
  }
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return fail('Такая запись уже существует', 409)
    if (e.code === 'P2025') return fail('Запись не найдена', 404)
    if (e.code === 'P2003') return fail('Некорректная связь данных', 400)
  }
  if (e instanceof Error) {
    const status = (e as { status?: number }).status
    if (typeof status === 'number' && status >= 400 && status < 500) {
      return fail(e.message || 'Ошибка запроса', status)
    }
    if (e.message === 'UNAUTHORIZED') return fail('Требуется авторизация', 401)
    if (e.message === 'FORBIDDEN')    return fail('Доступ запрещён', 403)
  }
  console.error('[api error]', e)
  return fail('Внутренняя ошибка сервера', 500)
}