import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { UtilisateursClient } from '@/components/utilisateurs-client'

export default async function UtilisateursPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI') redirect('/dashboard')
  return <UtilisateursClient />
}
