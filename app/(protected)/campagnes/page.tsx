import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { CampagnesClient } from '@/components/campagnes-client'

export default async function CampagnesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <CampagnesClient role={role} />
}
