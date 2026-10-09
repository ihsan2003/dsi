import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { TracabiliteClient } from '@/components/tracabilite-client'

export default async function TracabilitePage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <TracabiliteClient />
}
