import { NextRequest, NextResponse } from 'next/server'

// Кешируем dummy-хеш: вычисляется лениво, один раз на процесс.
// Промис кешируем, чтобы параллельные первые запросы не гонялись.
let DUMMY_HASH_PROMISE: Promise<string> | null = null
function getDummyHash(): Promise<string> {
  if (!DUMMY_HASH_PROMISE) {
    DUMMY_HASH_PROMISE = (async () => {
      const { hashPassword } = await import('@/lib/server/password')
      return hashPassword('timing-attack-dummy-password')
    })()
  }
  return DUMMY_HASH_PROMISE
}

export async function POST(req: NextRequest) {
  try {
    const { prisma } = await import('@/lib/server/prisma')
    const { verifyPassword } = await import('@/lib/server/password')
    const { loginSchema } = await import('@/lib/server/validation')
    const { checkBlocked, registerFailure, resetFailures } = await import('@/lib/server/rate-limit')
    const { signSession, COOKIE_NAME, MAX_AGE } = await import('@/lib/server/jwt')

    const { email, password } = loginSchema.parse(await req.json())

    if (await checkBlocked(email)) {
      return NextResponse.json(
        { success: false, error: 'Аккаунт временно заблокирован (15 мин)' },
        { status: 429 },
      )
    }

    const user = await prisma.user.findUnique({ where: { email } })

    // Всегда вызываем verifyPassword — иначе время ответа зависит от
    // существования email (timing-атака на энумерацию пользователей).
    const hashToCheck = user?.passwordHash ?? await getDummyHash()
    const passwordOk = await verifyPassword(hashToCheck, password)

    if (!user || !passwordOk) {
      await registerFailure(email)
      return NextResponse.json(
        { success: false, error: 'Неверный email или пароль' },
        { status: 401 },
      )
    }

    await resetFailures(user.id)
    await prisma.auditLog.create({
      data: { userId: user.id, action: 'login_success', details: user.email },
    })

    const token = await signSession({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role === 'ADMIN' ? 'admin' : 'client',
    })

    const res = NextResponse.json({
      success: true,
      value: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role === 'ADMIN' ? 'admin' : 'client',
      },
    })
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: MAX_AGE,
      path: '/',
    })
    return res
  } catch (e: any) {
    console.error('[/api/auth/login] error:', e)
    if (e?.name === 'ZodError') {
      return NextResponse.json(
        { success: false, error: e.errors?.[0]?.message ?? 'Некорректные данные' },
        { status: 422 },
      )
    }
    return NextResponse.json(
      { success: false, error: e?.message ?? 'Внутренняя ошибка сервера' },
      { status: 500 },
    )
  }
}