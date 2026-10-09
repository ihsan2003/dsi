import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import JournauxActiviteClient from '@/components/journaux-activite-client'

export default async function JournauxActivitePage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any).role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <JournauxActiviteClient role={role} />
}
