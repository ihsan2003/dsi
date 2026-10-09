import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import ReconciliationClient from '@/components/reconciliation-client'

export default async function ReconciliationPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  return <ReconciliationClient role={(session.user as any).role} />
}
