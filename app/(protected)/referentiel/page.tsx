import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { ReferentielClient } from '@/components/referentiel-client'

export default async function ReferentielPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  return <ReferentielClient role={role} />
}
