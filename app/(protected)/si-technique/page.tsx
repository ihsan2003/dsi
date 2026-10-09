import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { SiTechniqueClient } from '@/components/si-technique-client'

export default async function SiTechniquePage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any).role
  if (role !== 'ADMIN_SI' && role !== 'RSSI') redirect('/dashboard')
  return <SiTechniqueClient />
}
