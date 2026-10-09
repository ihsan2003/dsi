'use client'

import { useEffect, useState } from 'react'
import { CATEGORIES_PARAMETRAGE } from '@/lib/parametrage'

export type OptionParametre = { code: string; libelle: string; couleur?: string | null }

// Fallback statique construit à partir du registre (valeurs par défaut).
const FALLBACK: Record<string, OptionParametre[]> = Object.fromEntries(
  CATEGORIES_PARAMETRAGE.map((c) => [
    c.categorie,
    c.valeurs.map((v) => ({ code: v.code, libelle: v.libelle, couleur: v.couleur })),
  ]),
)

let cache: Record<string, OptionParametre[]> | null = null

/**
 * Charge une fois les valeurs actives depuis /api/parametrage et expose des
 * aides pour peupler les listes déroulantes. En cas d’absence de valeur en base
 * (ou d’erreur), on retombe sur les valeurs par défaut du registre : le
 * comportement existant est ainsi toujours préservé.
 */
export function useParametres() {
  const [map, setMap] = useState<Record<string, OptionParametre[]> | null>(cache)
  const [loading, setLoading] = useState(!cache)

  useEffect(() => {
    if (cache) return
    let annule = false
    fetch('/api/parametrage?actif=1')
      .then((r) => r.json())
      .then((rows: any[]) => {
        if (annule) return
        const grouped: Record<string, OptionParametre[]> = {}
        if (Array.isArray(rows)) {
          for (const r of rows) {
            if (!grouped[r.categorie]) grouped[r.categorie] = []
            grouped[r.categorie].push({ code: r.code, libelle: r.libelle, couleur: r.couleur })
          }
        }
        cache = grouped
        setMap(grouped)
      })
      .catch(() => {})
      .finally(() => { if (!annule) setLoading(false) })
    return () => { annule = true }
  }, [])

  const options = (categorie: string): OptionParametre[] => {
    const dyn = map?.[categorie]
    if (dyn && dyn.length > 0) return dyn
    return FALLBACK[categorie] ?? []
  }

  const labelFor = (categorie: string, code: string): string =>
    options(categorie).find((o) => o.code === code)?.libelle ?? code

  const colorFor = (categorie: string, code: string): string =>
    options(categorie).find((o) => o.code === code)?.couleur ?? ''

  return { options, labelFor, colorFor, loading }
}
