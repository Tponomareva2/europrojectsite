import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../lib/server/password'

const prisma = new PrismaClient()

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@europroject.ru'
  const adminPassword = process.env.ADMIN_PASSWORD ?? 'Admin12345!'
  const adminName = process.env.ADMIN_NAME ?? 'Администратор'
  const adminPhone = process.env.ADMIN_PHONE ?? '+74951234567'

  const passwordHash = await hashPassword(adminPassword)

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      phone: adminPhone,
      passwordHash,
      role: 'ADMIN',
      failedAttempts: 0,
      blockedUntil: null,
    },
    create: {
      email: adminEmail,
      name: adminName,
      phone: adminPhone,
      passwordHash,
      role: 'ADMIN',
    },
  })

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'seed_admin',
      details: `Создан/обновлён администратор ${adminEmail}`,
    },
  })

  console.log(`✅ Администратор готов: ${adminEmail}`)
  console.log(`   Пароль: ${adminPassword}`)
}

main()
  .catch(e => {
    console.error('❌ Ошибка seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })