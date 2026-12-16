// lib/server/password.ts
import bcrypt from 'bcryptjs'
import argon2 from 'argon2'

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { type: argon2.argon2id })
}

export async function verifyPassword(storedHash: string, password: string): Promise<boolean> {
  if (!storedHash || typeof storedHash !== 'string') return false
  try {
    // поддержка старых bcrypt-хешей (если где-то остались)
    if (storedHash.startsWith('$2')) {
      return await bcrypt.compare(password, storedHash)
    }
    // argon2 и argon2id
    if (storedHash.startsWith('$argon2')) {
      return await argon2.verify(storedHash, password)
    }
    return false
  } catch (e) {
    console.error('[verifyPassword]', e)
    return false
  }
}