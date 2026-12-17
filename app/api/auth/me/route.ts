import { NextResponse } from 'next/server'
import { connection } from 'next/server'

export async function GET() {
  await connection()
  try {
    const { getCurrentUser } = await import('@/lib/server/session')
    const user = await getCurrentUser()
    return NextResponse.json({ success: true, value: user })
  } catch (e) {
    console.error('[api/auth/me] error:', e)
    return NextResponse.json(
      { success: false, error: e instanceof Error ? e.message : 'Внутренняя ошибка' },
      { status: 500 },
    )
  }
}