import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { DemandesListClient } from '@/components/demandes-list'

export default async function DemandesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role ?? 'DEMANDEUR'
  return <DemandesListClient role={role} />
}
