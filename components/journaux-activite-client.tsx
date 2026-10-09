'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Upload, FileSpreadsheet, Database, Trash2, RefreshCw, Link2, Link2Off,
  CheckCircle2, Clock, FileDown, Server, ListChecks,
} from 'lucide-react'
import { FadeIn } from '@/components/ui/animate'
import { toast } from 'sonner'

type ImportItem = {
  id: number
  source: string
  nomFichier: string
  nbLignes: number
  nbRapproches: number
  periodeDebut: string | null
  periodeFin: string | null
  importePar: string | null
  createdAt: string
  nbActivites: number
}
type Stats = {
  totalImports: number
  totalActivites: number
  rapprochees: number
  nonRapprochees: number
  derniereActivite: string | null
  parSource: { source: string; total: number }[]
}

const SOURCES = [
  'Active Directory', 'GLPI', 'Nutanix', 'Sophos Firewall', 'Sophos Central',
  'Sophos Connect', 'Autre',
]

// Champs cibles pour le mapping
const CHAMPS: { key: string; label: string; requis?: boolean }[] = [
  { key: 'compteIdentifiant', label: "Identifiant du compte", requis: true },
  { key: 'dateActivite', label: "Date / horodatage", requis: true },
  { key: 'utilisateurEmail', label: "E-mail utilisateur" },
  { key: 'application', label: "Application / ressource" },
  { key: 'action', label: "Action / événement" },
  { key: 'resultat', label: "Résultat (succès/échec)" },
  { key: 'adresseIp', label: "Adresse IP" },
]

// ---- Parseur CSV robuste (guillemets, délimiteur auto , ou ;) ----
function detectDelimiter(sample: string): string {
  const firstLine = sample.split(/\r?\n/)[0] ?? ''
  const c = (firstLine.match(/,/g) || []).length
  const s = (firstLine.match(/;/g) || []).length
  const t = (firstLine.match(/\t/g) || []).length
  if (t > c && t > s) return '\t'
  return s > c ? ';' : ','
}

function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const delim = detectDelimiter(text)
  const rows: string[][] = []
  let field = ''
  let row: string[] = []
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++ }
        else inQuotes = false
      } else field += ch
    } else {
      if (ch === '"') inQuotes = true
      else if (ch === delim) { row.push(field); field = '' }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = '' }
      else if (ch === '\r') { /* ignore */ }
      else field += ch
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row) }
  const nonEmpty = rows.filter((r) => r.some((c) => c.trim() !== ''))
  if (nonEmpty.length === 0) return { headers: [], rows: [] }
  const headers = nonEmpty[0].map((h) => h.trim())
  return { headers, rows: nonEmpty.slice(1) }
}

// Auto-mapping par mots-clés
function autoMap(headers: string[]): Record<string, string> {
  const m: Record<string, string> = {}
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const rules: Record<string, string[]> = {
    compteIdentifiant: ['identifiant', 'compte', 'login', 'samaccountname', 'username', 'user', 'utilisateur', 'account'],
    dateActivite: ['date', 'horodatage', 'timestamp', 'datetime', 'lastlogon', 'derniere', 'heure', 'time'],
    utilisateurEmail: ['email', 'mail', 'courriel', 'upn'],
    application: ['application', 'app', 'ressource', 'resource', 'service', 'systeme', 'system'],
    action: ['action', 'evenement', 'event', 'operation', 'activite', 'activity', 'type'],
    resultat: ['resultat', 'result', 'statut', 'status', 'succes', 'success', 'outcome'],
    adresseIp: ['ip', 'adresse', 'address', 'source'],
  }
  for (const champ of Object.keys(rules)) {
    for (const h of headers) {
      const nh = norm(h)
      if (rules[champ].some((kw) => nh.includes(kw))) { m[champ] = h; break }
    }
  }
  return m
}

function Kpi({ icon: Icon, label, value, color }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string | number; color: string }) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}><Icon className="w-5 h-5" /></div>
        <div>
          <div className="text-2xl font-bold leading-none">{value}</div>
          <div className="text-xs text-muted-foreground mt-1">{label}</div>
        </div>
      </CardContent>
    </Card>
  )
}

function fmtDate(s: string | null) {
  if (!s) return '—'
  try { return new Date(s).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) } catch { return s }
}
function fmtDay(s: string | null) {
  if (!s) return '—'
  try { return new Date(s).toLocaleDateString('fr-FR', { dateStyle: 'medium', timeZone: 'UTC' } as any) } catch { return s }
}

export default function JournauxActiviteClient({ role }: { role?: string }) {
  const [data, setData] = useState<{ imports: ImportItem[]; stats: Stats } | null>(null)
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState('Active Directory')
  const [sourceLibre, setSourceLibre] = useState('')
  const [fileName, setFileName] = useState('')
  const [headers, setHeaders] = useState<string[]>([])
  const [rows, setRows] = useState<string[][]>([])
  const [mapping, setMapping] = useState<Record<string, string>>({})
  const [importing, setImporting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/journaux-activite')
      const j = await res.json()
      if (res.ok) setData(j)
      else toast.error(j.error || 'Erreur de chargement')
    } catch { toast.error('Erreur réseau') } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFileName(f.name)
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || '')
      const { headers, rows } = parseCsv(text)
      if (headers.length === 0) { toast.error('Fichier vide ou illisible'); return }
      setHeaders(headers)
      setRows(rows)
      setMapping(autoMap(headers))
      toast.success(`${rows.length} ligne(s) détectée(s)`)
    }
    reader.readAsText(f, 'utf-8')
  }

  const previewRows = useMemo(() => rows.slice(0, 5), [rows])

  const sourceFinale = source === 'Autre' ? sourceLibre.trim() : source
  const mappingValide = mapping.compteIdentifiant && mapping.dateActivite

  async function doImport() {
    if (!sourceFinale) { toast.error('Précisez la source'); return }
    if (!mappingValide) { toast.error('Mappez au minimum l\'identifiant du compte et la date'); return }
    const idx: Record<string, number> = {}
    for (const c of CHAMPS) {
      if (mapping[c.key]) idx[c.key] = headers.indexOf(mapping[c.key])
    }
    const lignes = rows.map((r) => {
      const o: any = {}
      for (const key of Object.keys(idx)) o[key] = r[idx[key]] ?? ''
      return o
    }).filter((o) => (o.compteIdentifiant || '').toString().trim() !== '')

    if (lignes.length === 0) { toast.error('Aucune ligne exploitable'); return }

    setImporting(true)
    try {
      const res = await fetch('/api/journaux-activite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: sourceFinale, nomFichier: fileName, lignes }),
      })
      const j = await res.json()
      if (res.ok) {
        toast.success(`Import réussi : ${j.nbLignes} lignes, ${j.nbRapproches} rapprochées`)
        setHeaders([]); setRows([]); setMapping({}); setFileName('')
        if (fileRef.current) fileRef.current.value = ''
        load()
      } else toast.error(j.error || 'Erreur d\'import')
    } catch { toast.error('Erreur réseau') } finally { setImporting(false) }
  }

  async function supprimer(id: number) {
    if (!confirm('Supprimer ce lot d\'import et toutes ses activités ?')) return
    try {
      const res = await fetch(`/api/journaux-activite?importId=${id}`, { method: 'DELETE' })
      const j = await res.json()
      if (res.ok) { toast.success('Lot supprimé'); load() }
      else toast.error(j.error || 'Erreur')
    } catch { toast.error('Erreur réseau') }
  }

  function downloadTemplate() {
    const bom = '\ufeff'
    const csv = bom + [
      'identifiant_compte;email_utilisateur;application;action;resultat;adresse_ip;date_activite',
      'jdupont;j.dupont@entraide.ma;GLPI;LOGIN;SUCCES;10.0.0.12;2026-09-15 08:41:00',
      'admin_ad;admin@entraide.ma;Active Directory;LOGON;SUCCES;10.0.0.2;2026-09-16 22:03:00',
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'modele_journal_activite.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const stats = data?.stats
  const selCls = 'h-10 rounded-md border border-input bg-background px-3 text-sm w-full'

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      <FadeIn>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: '#1F3864' }}>
              <FileSpreadsheet className="w-7 h-7" /> Journaux d'activité des référentiels
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Importez périodiquement les journaux (export CSV) de chaque système du SI. Les activités sont rapprochées des comptes et utilisateurs, puis exploitées par la réconciliation fondée sur l'usage réel.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={downloadTemplate}>
              <FileDown className="w-4 h-4 mr-1" /> Modèle CSV
            </Button>
            <Button variant="outline" size="sm" onClick={load} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-1 ${loading ? 'animate-spin' : ''}`} /> Actualiser
            </Button>
          </div>
        </div>
      </FadeIn>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Kpi icon={Database} label="Lots importés" value={stats?.totalImports ?? 0} color="bg-indigo-50 text-indigo-600" />
        <Kpi icon={ListChecks} label="Activités enregistrées" value={stats?.totalActivites ?? 0} color="bg-blue-50 text-blue-600" />
        <Kpi icon={Link2} label="Activités rapprochées" value={stats?.rapprochees ?? 0} color="bg-green-50 text-green-600" />
        <Kpi icon={Clock} label="Dernière activité" value={fmtDay(stats?.derniereActivite ?? null)} color="bg-slate-100 text-slate-600" />
      </div>

      {/* Import */}
      <Card className="shadow-sm">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center gap-2 font-semibold" style={{ color: '#1F3864' }}>
            <Upload className="w-5 h-5" /> Nouvel import
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Système source</label>
              <select className={selCls} value={source} onChange={(e) => setSource(e.target.value)}>
                {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {source === 'Autre' && (
                <input className={`${selCls} mt-2`} placeholder="Nom du système" value={sourceLibre} onChange={(e) => setSourceLibre(e.target.value)} />
              )}
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Fichier CSV du journal</label>
              <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={onFile}
                className="block w-full text-sm mt-1 file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-[#1F3864] file:text-white hover:file:bg-[#16294a] cursor-pointer" />
              {fileName && <p className="text-xs text-muted-foreground mt-1">{fileName} — {rows.length} ligne(s)</p>}
            </div>
          </div>

          {headers.length > 0 && (
            <>
              <div className="border-t pt-4">
                <div className="text-sm font-medium mb-2">Correspondance des colonnes</div>
                <div className="grid md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {CHAMPS.map((c) => (
                    <div key={c.key}>
                      <label className="text-xs text-muted-foreground">
                        {c.label} {c.requis && <span className="text-red-500">*</span>}
                      </label>
                      <select className={selCls} value={mapping[c.key] ?? ''}
                        onChange={(e) => setMapping((m) => ({ ...m, [c.key]: e.target.value }))}>
                        <option value="">— Ignorer —</option>
                        {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aperçu */}
              <div className="border-t pt-4">
                <div className="text-sm font-medium mb-2">Aperçu (5 premières lignes)</div>
                <div className="overflow-x-auto border rounded-md">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        {headers.map((h) => <TableHead key={h} className="whitespace-nowrap text-xs">{h}</TableHead>)}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {previewRows.map((r, i) => (
                        <TableRow key={i}>
                          {headers.map((_, j) => <TableCell key={j} className="text-xs whitespace-nowrap">{r[j] ?? ''}</TableCell>)}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setHeaders([]); setRows([]); setMapping({}); setFileName(''); if (fileRef.current) fileRef.current.value='' }}>
                  Annuler
                </Button>
                <Button onClick={doImport} disabled={importing || !mappingValide} style={{ backgroundColor: '#1F3864' }}>
                  {importing ? <RefreshCw className="w-4 h-4 mr-1 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />}
                  Importer {rows.length} ligne(s)
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Répartition par source */}
      {stats && stats.parSource.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {stats.parSource.map((s) => (
            <Badge key={s.source} variant="outline" className="gap-1 py-1.5">
              <Server className="w-3.5 h-3.5" /> {s.source}: <span className="font-semibold">{s.total}</span>
            </Badge>
          ))}
        </div>
      )}

      {/* Historique des imports */}
      <Card className="shadow-sm">
        <CardContent className="p-0">
          <div className="p-4 font-semibold border-b" style={{ color: '#1F3864' }}>Historique des imports</div>
          {loading ? (
            <div className="p-12 text-center text-muted-foreground">Chargement…</div>
          ) : (data?.imports.length ?? 0) === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <FileSpreadsheet className="w-10 h-10 mx-auto mb-2 opacity-40" />
              Aucun journal importé pour l'instant.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Source</TableHead>
                    <TableHead>Fichier</TableHead>
                    <TableHead className="text-center">Lignes</TableHead>
                    <TableHead className="text-center">Rapprochées</TableHead>
                    <TableHead>Période couverte</TableHead>
                    <TableHead>Importé par</TableHead>
                    <TableHead>Date d'import</TableHead>
                    <TableHead className="w-[60px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data!.imports.map((imp) => {
                    const taux = imp.nbLignes > 0 ? Math.round((imp.nbRapproches / imp.nbLignes) * 100) : 0
                    return (
                      <TableRow key={imp.id} className="hover:bg-muted/30">
                        <TableCell><Badge className="bg-[#1F3864] text-white">{imp.source}</Badge></TableCell>
                        <TableCell className="text-sm font-mono max-w-[180px] truncate" title={imp.nomFichier}>{imp.nomFichier}</TableCell>
                        <TableCell className="text-center text-sm">{imp.nbLignes}</TableCell>
                        <TableCell className="text-center">
                          <span className={`inline-flex items-center gap-1 text-sm ${taux >= 80 ? 'text-green-600' : taux >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                            {taux >= 40 ? <Link2 className="w-3.5 h-3.5" /> : <Link2Off className="w-3.5 h-3.5" />}
                            {imp.nbRapproches} ({taux}%)
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{fmtDay(imp.periodeDebut)} → {fmtDay(imp.periodeFin)}</TableCell>
                        <TableCell className="text-sm">{imp.importePar ?? '—'}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{fmtDate(imp.createdAt)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="icon" onClick={() => supprimer(imp.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground flex items-center gap-1">
        <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
        Les activités rapprochées alimentent automatiquement la réconciliation (détection de dormance, comptes non utilisés, activité sans habilitation).
      </p>
    </div>
  )
}
