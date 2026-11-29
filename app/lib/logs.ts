import type { LogEntry } from './types'
import { K_LOG, load, save } from './storage'

export function addLog(
  action: string,
  details = '',
  user: { email: string; name: string } | null = null
): void {
  if (typeof window === 'undefined') return
  const log = load<LogEntry>(K_LOG)
  log.push({
    id: Date.now() + Math.random(),
    ts: new Date().toISOString(),
    user: user ? user.email : 'guest',
    name: user ? user.name : 'Гость',
    action, details,
  })
  if (log.length > 500) log.splice(0, log.length - 500)
  save(K_LOG, log)
}