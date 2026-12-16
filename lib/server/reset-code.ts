import { createHmac, timingSafeEqual } from 'crypto'

const SECRET = process.env.JWT_SECRET
const IS_PROD = process.env.NODE_ENV === 'production'
const FALLBACK = 'dev-reset-secret'

if (!SECRET && IS_PROD) {
  console.error('[reset-code] JWT_SECRET is not set — reset codes disabled in production')
}

function getSecret(): string {
  if (SECRET) return SECRET
  if (IS_PROD) throw new Error('JWT_SECRET is required in production for reset codes')
  return FALLBACK
}

export function hashResetCode(code: string): string {
  return createHmac('sha256', getSecret()).update(code).digest('hex')
}

export function verifyResetCode(storedHash: string, code: string): boolean {
  try {
    const computed = Buffer.from(hashResetCode(code), 'hex')
    const stored = Buffer.from(storedHash, 'hex')
    if (computed.length !== stored.length) return false
    return timingSafeEqual(computed, stored)
  } catch {
    return false
  }
}