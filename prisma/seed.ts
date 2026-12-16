// prisma/seed.ts
import { PrismaClient, Role } from '@prisma/client'
import argon2 from 'argon2'
import 'dotenv/config'

const prisma = new PrismaClient()

async function main() {
  const rawEmail = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!rawEmail || !password) {
    console.error('❌ ADMIN_EMAIL / ADMIN_PASSWORD не заданы в .env')
    process.exit(1)
  }

  const email = rawEmail.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.error('❌ ADMIN_EMAIL некорректный')
    process.exit(1)
  }
  if (password.length < 12) {
    console.error('❌ ADMIN_PASSWORD слишком короткий (минимум 12 символов)')
    process.exit(1)
  }

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id })

  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, role: Role.ADMIN },
    create: { email, name: 'Администратор', passwordHash, role: Role.ADMIN },
  })

  console.log(`✅ Админ готов: ${admin.email} (role=${admin.role})`)
}

main()
  .catch(e => {
    console.error('❌ Seed failed:', e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())