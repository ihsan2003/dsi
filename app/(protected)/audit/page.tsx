import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AuditClient } from '@/components/audit-client'

export default async function AuditPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  const role = (session.user as any)?.role
  if (role !== 'ADMIN_SI') redirect('/dashboard')
  return <AuditClient />
}
