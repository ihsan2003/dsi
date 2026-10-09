import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { OrganigrammeClient } from '@/components/organigramme-client'

export default async function OrganigrammePage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  return <OrganigrammeClient />
}
