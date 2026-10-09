import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { ComptesClient } from '@/components/comptes-client'

export default async function ComptesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <ComptesClient />
}
