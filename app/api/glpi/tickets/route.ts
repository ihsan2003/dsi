export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { rechercherTickets, isGlpiConfigured } from '@/lib/glpi'

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

    const q = req.nextUrl.searchParams.get('q') ?? ''
    const { tickets, simule } = await rechercherTickets(q)
    return NextResponse.json({ tickets, simule, configure: isGlpiConfigured() })
  } catch (error: any) {
    console.error('GET glpi tickets error:', error)
    return NextResponse.json({ error: 'Impossible de contacter GLPI', tickets: [], simule: false }, { status: 500 })
  }
}
