import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { ExceptionsClient } from '@/components/exceptions-client'

export default async function ExceptionsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <ExceptionsClient role={role} />
}
