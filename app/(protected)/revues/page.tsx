import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { RevuesClient } from '@/components/revues-client'

export default async function RevuesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <RevuesClient />
}
