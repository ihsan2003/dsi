import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { NouvelleDemandeForm } from '@/components/nouvelle-demande-form'

export default async function NouvelleDemandeePage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const userId = (session.user as any)?.id ?? ''
  const userName = session.user?.name ?? ''
  const userEmail = session.user?.email ?? ''
  return <NouvelleDemandeForm userId={userId} userName={userName} userEmail={userEmail} />
}
