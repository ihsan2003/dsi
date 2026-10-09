import { PrismaClient } from '@prisma/client'
import { importerApplicationsSI } from '../lib/applications-si'

const prisma = new PrismaClient()

async function main() {
  const res = await importerApplicationsSI(prisma)
  console.log(`Applications SI : ${res.crees} créée(s), ${res.maj} mise(s) à jour (total ${res.total}).`)
}

main().finally(() => prisma.$disconnect())
