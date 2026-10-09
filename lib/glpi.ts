// Couche d'intégration GLPI (API REST apirest.php)
// Fonctionne en 2 modes :
//  - MODE RÉEL : si GLPI_API_URL / GLPI_APP_TOKEN / GLPI_USER_TOKEN sont renseignés
//    avec de vraies valeurs (URL http), on interroge l'API GLPI.
//  - MODE SIMULÉ : sinon, on renvoie des tickets fictifs pour démontrer le flux.

export type GlpiTicket = {
  id: string
  titre: string
  statut: string
  statutCode?: number
  demandeur?: string
  dateOuverture?: string | null
  url?: string
}

const PLACEHOLDER = '__A_CONFIGURER__'

export function isGlpiConfigured(): boolean {
  const url = process.env.GLPI_API_URL
  const app = process.env.GLPI_APP_TOKEN
  const user = process.env.GLPI_USER_TOKEN
  return (
    !!url && url !== PLACEHOLDER && /^https?:\/\//i.test(url) &&
    !!app && app !== PLACEHOLDER &&
    !!user && user !== PLACEHOLDER
  )
}

// Correspondance des statuts numériques GLPI -> libellés FR
const STATUTS_GLPI: Record<number, string> = {
  1: 'Nouveau',
  2: 'En cours (attribué)',
  3: 'En cours (planifié)',
  4: 'En attente',
  5: 'Résolu',
  6: 'Clos',
}

function webUrlFor(id: string): string | undefined {
  const web = process.env.GLPI_WEB_URL
  if (web && web !== PLACEHOLDER && /^https?:\/\//i.test(web)) {
    return `${web.replace(/\/$/, '')}/front/ticket.form.php?id=${id}`
  }
  return undefined
}

// ---------- MODE SIMULÉ ----------
const TICKETS_SIMULES: GlpiTicket[] = [
  { id: '10234', titre: 'Demande de création de compte Active Directory - N. El Amrani', statut: 'Nouveau', demandeur: 'Service RH', dateOuverture: '2026-09-01' },
  { id: '10235', titre: 'Accès module Paiements ERP Finance pour la trésorerie', statut: 'En cours (attribué)', demandeur: 'Direction Financière', dateOuverture: '2026-09-02' },
  { id: '10240', titre: 'Habilitation console Nutanix Prism - équipe Infrastructure', statut: 'En attente', demandeur: 'Pôle Infrastructure', dateOuverture: '2026-09-04' },
  { id: '10251', titre: 'Accès lecture SIEM Wazuh pour analyste SOC junior', statut: 'Nouveau', demandeur: 'RSSI', dateOuverture: '2026-09-06' },
  { id: '10258', titre: 'Droits de restauration Veeam - astreinte week-end', statut: 'En cours (planifié)', demandeur: 'Exploitation', dateOuverture: '2026-09-07' },
  { id: '10262', titre: 'Ouverture accès VPN nomade - mission externe', statut: 'Nouveau', demandeur: 'Direction SI', dateOuverture: '2026-09-08' },
  { id: '10270', titre: 'Compte technicien support GLPI niveau 1', statut: 'En attente', demandeur: 'Helpdesk', dateOuverture: '2026-09-09' },
]

function rechercheSimulee(q: string): GlpiTicket[] {
  const query = (q || '').trim().toLowerCase()
  let base = TICKETS_SIMULES
  if (query) {
    base = TICKETS_SIMULES.filter(
      (t) => t.titre.toLowerCase().includes(query) || t.id.includes(query) || (t.demandeur ?? '').toLowerCase().includes(query),
    )
  }
  return base.map((t) => ({ ...t, url: webUrlFor(t.id) }))
}

function ticketSimule(id: string): GlpiTicket | null {
  const t = TICKETS_SIMULES.find((x) => x.id === String(id))
  return t ? { ...t, url: webUrlFor(t.id) } : null
}

// ---------- MODE RÉEL ----------
async function initSession(): Promise<string> {
  const url = process.env.GLPI_API_URL!.replace(/\/$/, '')
  const res = await fetch(`${url}/initSession`, {
    method: 'GET',
    headers: {
      'App-Token': process.env.GLPI_APP_TOKEN!,
      Authorization: `user_token ${process.env.GLPI_USER_TOKEN!}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`initSession GLPI a échoué (${res.status})`)
  const data = await res.json()
  return data.session_token as string
}

async function killSession(sessionToken: string): Promise<void> {
  const url = process.env.GLPI_API_URL!.replace(/\/$/, '')
  try {
    await fetch(`${url}/killSession`, {
      method: 'GET',
      headers: { 'App-Token': process.env.GLPI_APP_TOKEN!, 'Session-Token': sessionToken },
    })
  } catch {
    /* silencieux */
  }
}

function mapTicketReel(item: any): GlpiTicket {
  // item issu de search (clés numériques) ou de getItem (clés nommées)
  const id = String(item['2'] ?? item.id ?? '')
  const titre = item['1'] ?? item.name ?? `Ticket ${id}`
  const statutCode = Number(item['12'] ?? item.status ?? 1)
  const dateOuverture = item['15'] ?? item.date ?? null
  return {
    id,
    titre,
    statut: STATUTS_GLPI[statutCode] ?? `Statut ${statutCode}`,
    statutCode,
    dateOuverture,
    url: webUrlFor(id),
  }
}

async function rechercheReelle(q: string): Promise<GlpiTicket[]> {
  const url = process.env.GLPI_API_URL!.replace(/\/$/, '')
  const session = await initSession()
  try {
    const params = new URLSearchParams()
    // colonnes retournées : 1=titre, 2=id, 12=statut, 15=date
    ;['1', '2', '12', '15'].forEach((f, i) => params.append(`forcedisplay[${i}]`, f))
    if (q && q.trim()) {
      params.append('criteria[0][field]', '1')
      params.append('criteria[0][searchtype]', 'contains')
      params.append('criteria[0][value]', q.trim())
    }
    params.append('range', '0-24')
    const res = await fetch(`${url}/search/Ticket?${params.toString()}`, {
      method: 'GET',
      headers: { 'App-Token': process.env.GLPI_APP_TOKEN!, 'Session-Token': session, 'Content-Type': 'application/json' },
      cache: 'no-store',
    })
    if (!res.ok) throw new Error(`Recherche GLPI a échoué (${res.status})`)
    const data = await res.json()
    const rows: any[] = data?.data ?? []
    return rows.map(mapTicketReel)
  } finally {
    await killSession(session)
  }
}

async function ticketReel(id: string): Promise<GlpiTicket | null> {
  const url = process.env.GLPI_API_URL!.replace(/\/$/, '')
  const session = await initSession()
  try {
    const res = await fetch(`${url}/Ticket/${id}`, {
      method: 'GET',
      headers: { 'App-Token': process.env.GLPI_APP_TOKEN!, 'Session-Token': session, 'Content-Type': 'application/json' },
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = await res.json()
    return mapTicketReel(data)
  } finally {
    await killSession(session)
  }
}

// ---------- API publique de la couche ----------
export async function rechercherTickets(q: string): Promise<{ tickets: GlpiTicket[]; simule: boolean }> {
  if (isGlpiConfigured()) {
    const tickets = await rechercheReelle(q)
    return { tickets, simule: false }
  }
  return { tickets: rechercheSimulee(q), simule: true }
}

export async function recupererTicket(id: string): Promise<{ ticket: GlpiTicket | null; simule: boolean }> {
  if (isGlpiConfigured()) {
    const ticket = await ticketReel(id)
    return { ticket, simule: false }
  }
  return { ticket: ticketSimule(id), simule: true }
}
