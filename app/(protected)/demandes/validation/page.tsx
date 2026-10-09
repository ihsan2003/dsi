import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { ValidationClient } from '@/components/validation-client'

export default async function ValidationPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role ?? 'DEMANDEUR'
  if (role === 'DEMANDEUR') redirect('/demandes')
  return <ValidationClient role={role} />
}
