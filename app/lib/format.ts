/**
 * Форматирование российского номера телефона в маску +7 (XXX) XXX-XX-XX.
 * Принимает любую строку, оставляет только цифры, нормализует 8 → +7,
 * обрезает до 11 цифр.
 */
export function formatPhone(value: string): string {
  let v = value.replace(/\D/g, '')
  if (!v) return ''

  if (v.startsWith('8')) v = '7' + v.slice(1)
  if (!v.startsWith('7')) v = '7' + v
  v = v.slice(0, 11)

  let out = '+7'
  if (v.length > 1) out += ' (' + v.slice(1, 4)

  if (v.length >= 4) out += ')'
  if (v.length > 4) out += ' ' + v.slice(4, 7)
  if (v.length >= 8) out += '-' + v.slice(7, 9)
  if (v.length >= 10) out += '-' + v.slice(9, 11)
  return out
}

/** Только цифры — для валидации (11 цифр) и отправки на сервер. */
export function phoneDigits(value: string): string {
  return value.replace(/\D/g, '')
}