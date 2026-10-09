import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import { FicheAccesClient } from '@/components/fiche-acces-client'

export default async function FicheAccesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any).role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <FicheAccesClient />
}
