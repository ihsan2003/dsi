import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { DemandeDetailClient } from '@/components/demande-detail'

export default async function DemandeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const { id } = await params
  const role = (session.user as any)?.role ?? 'DEMANDEUR'
  return <DemandeDetailClient id={id} role={role} />
}
