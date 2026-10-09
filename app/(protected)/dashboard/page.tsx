import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { DashboardContent } from '@/components/dashboard-content'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role ?? 'DEMANDEUR'
  const userName = session.user?.name ?? 'Utilisateur'

  return <DashboardContent role={role} userName={userName} />
}
