import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { HabilitationsClient } from '@/components/habilitations-client'

export default async function HabilitationsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  return <HabilitationsClient role={role} />
}
