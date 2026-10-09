export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import AttributionsReellesClient from '@/components/attributions-reelles-client'

export default async function Page() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any).role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <AttributionsReellesClient role={role} />
}
