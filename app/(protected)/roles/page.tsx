import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { RolesClient } from '@/components/roles-client'

export default async function RolesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <RolesClient role={role} />
}
