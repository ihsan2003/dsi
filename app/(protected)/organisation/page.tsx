import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { OrganisationClient } from '@/components/organisation-client'

export default async function OrganisationPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  return <OrganisationClient />
}
