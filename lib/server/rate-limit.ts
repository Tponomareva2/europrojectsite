import { prisma } from './prisma'

const MAX_ATTEMPTS = 5
const BLOCK_MS = 15 * 60 * 1000
const RESET_WINDOW_MS = 15 * 60 * 1000
const MAX_RESET_ATTEMPTS = 5
const FORGOT_LIMIT = 5
const FORGOT_WINDOW_MS = 60 * 60 * 1000 // 1 час
const forgotAttempts = new Map<string, { count: number; resetAt: number }>()

export async function checkBlocked(email: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return false
  if (user.blockedUntil && user.blockedUntil > new Date()) return true
  if (user.blockedUntil) {
    await prisma.user.update({
      where: { id: user.id },
      data: { blockedUntil: null, failedAttempts: 0 },
    })
  }
  return false
}

export async function registerFailure(email: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (!user) return

  await prisma.$transaction(async tx => {
    const updated = await tx.user.update({
      where: { id: user.id },
      data: { failedAttempts: { increment: 1 } },
      select: { failedAttempts: true },
    })
    if (updated.failedAttempts >= MAX_ATTEMPTS) {
      await tx.user.update({
        where: { id: user.id },
        data: { failedAttempts: 0, blockedUntil: new Date(Date.now() + BLOCK_MS) },
      })
    }
  })
}

export async function resetFailures(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { failedAttempts: 0, blockedUntil: null },
  })
}

// --- reset-code attempts (in-memory, single-instance; см. примечание) ---
const resetAttempts = new Map<string, { count: number; resetAt: number }>()

export function checkResetRateLimit(email: string): boolean {
  const now = Date.now()
  const entry = resetAttempts.get(email)
  if (!entry || entry.resetAt < now) return true
  return entry.count < MAX_RESET_ATTEMPTS
}

export function recordResetAttempt(email: string): void {
  const now = Date.now()
  const entry = resetAttempts.get(email)
  if (!entry || entry.resetAt < now) {
    resetAttempts.set(email, { count: 1, resetAt: now + RESET_WINDOW_MS })
  } else {
    entry.count += 1
  }
}

export function clearResetAttempts(email: string): void {
  resetAttempts.delete(email)
}
export function checkForgotRateLimit(email: string): boolean {
  const now = Date.now()
  const rec = forgotAttempts.get(email)
  if (!rec || rec.resetAt < now) return true
  return rec.count < FORGOT_LIMIT
}

export function recordForgotAttempt(email: string): void {
  const now = Date.now()
  const rec = forgotAttempts.get(email)
  if (!rec || rec.resetAt < now) {
    forgotAttempts.set(email, { count: 1, resetAt: now + FORGOT_WINDOW_MS })
  } else {
    rec.count++
  }
}