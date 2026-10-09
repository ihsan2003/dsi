'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { cn } from '@/lib/utils'
import {
  Shield, LayoutDashboard, FilePlus, FileText, Users, CheckSquare,
  ClipboardList, Activity, ScrollText, LogOut, ChevronLeft, ChevronRight,
  UserCog, Monitor, AlertTriangle, Menu, Database, KeyRound, ShieldCheck,
  ShieldAlert, ClipboardCheck, Network, GitBranch, Server, FileCheck2, IdCard,
  SlidersHorizontal, Workflow, ScanSearch, FileSpreadsheet
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

type NavItem = { label: string; href: string; icon: React.ReactNode }

function getNavItems(role: string): NavItem[] {
  const base: NavItem[] = [
    { label: 'Tableau de bord', href: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  ]

  if (role === 'DEMANDEUR') {
    return [
      ...base,
      { label: 'Nouvelle demande', href: '/demandes/nouvelle', icon: <FilePlus className="w-5 h-5" /> },
      { label: 'Mes demandes', href: '/demandes', icon: <FileText className="w-5 h-5" /> },
      { label: 'Mes habilitations', href: '/habilitations', icon: <KeyRound className="w-5 h-5" /> },
    ]
  }
  if (role === 'RESPONSABLE') {
    return [
      ...base,
      { label: 'Demandes à valider', href: '/demandes/validation', icon: <CheckSquare className="w-5 h-5" /> },
      { label: 'Demandes équipe', href: '/demandes', icon: <FileText className="w-5 h-5" /> },
      { label: 'Habilitations équipe', href: '/habilitations', icon: <KeyRound className="w-5 h-5" /> },
    ]
  }
  if (role === 'RSSI') {
    return [
      ...base,
      { label: 'Demandes sensibles', href: '/demandes/validation', icon: <AlertTriangle className="w-5 h-5" /> },
      { label: 'Toutes les demandes', href: '/demandes', icon: <FileText className="w-5 h-5" /> },
      { label: 'Habilitations', href: '/habilitations', icon: <KeyRound className="w-5 h-5" /> },
      { label: 'Rôles & SoD', href: '/roles', icon: <ShieldCheck className="w-5 h-5" /> },
      { label: 'Exceptions', href: '/exceptions', icon: <ShieldAlert className="w-5 h-5" /> },
      { label: 'Campagnes de revue', href: '/campagnes', icon: <ClipboardCheck className="w-5 h-5" /> },
      { label: 'Revue des droits', href: '/revues', icon: <ClipboardList className="w-5 h-5" /> },
      { label: 'Traçabilité', href: '/tracabilite', icon: <GitBranch className="w-5 h-5" /> },
      { label: 'Fiche d\'accès', href: '/fiche-acces', icon: <IdCard className="w-5 h-5" /> },
      { label: 'Organisation', href: '/organisation', icon: <Network className="w-5 h-5" /> },
      { label: 'Organigramme', href: '/organigramme', icon: <Workflow className="w-5 h-5" /> },
      { label: 'Référentiel SI', href: '/referentiel', icon: <Database className="w-5 h-5" /> },
      { label: 'SI technique', href: '/si-technique', icon: <Server className="w-5 h-5" /> },
      { label: 'Conformité', href: '/conformite', icon: <FileCheck2 className="w-5 h-5" /> },
      { label: 'Réconciliation', href: '/reconciliation', icon: <ScanSearch className="w-5 h-5" /> },
      { label: 'Journaux d\'activité', href: '/journaux-activite', icon: <FileSpreadsheet className="w-5 h-5" /> },
      { label: 'Attributions réelles', href: '/attributions-reelles', icon: <Users className="w-5 h-5" /> },
    ]
  }
  // ADMIN_SI
  return [
    ...base,
    { label: 'Toutes les demandes', href: '/demandes', icon: <FileText className="w-5 h-5" /> },
    { label: 'Attribution', href: '/demandes/validation', icon: <CheckSquare className="w-5 h-5" /> },
    { label: 'Habilitations', href: '/habilitations', icon: <KeyRound className="w-5 h-5" /> },
    { label: 'Référentiel SI', href: '/referentiel', icon: <Database className="w-5 h-5" /> },
    { label: 'Rôles & Permissions', href: '/roles', icon: <ShieldCheck className="w-5 h-5" /> },
    { label: 'Exceptions', href: '/exceptions', icon: <ShieldAlert className="w-5 h-5" /> },
    { label: 'Campagnes de revue', href: '/campagnes', icon: <ClipboardCheck className="w-5 h-5" /> },
    { label: 'Utilisateurs', href: '/utilisateurs', icon: <Users className="w-5 h-5" /> },
    { label: 'Fiche d\'accès', href: '/fiche-acces', icon: <IdCard className="w-5 h-5" /> },
    { label: 'Organisation', href: '/organisation', icon: <Network className="w-5 h-5" /> },
    { label: 'Organigramme', href: '/organigramme', icon: <Workflow className="w-5 h-5" /> },
    { label: 'Comptes', href: '/comptes', icon: <Monitor className="w-5 h-5" /> },
    { label: 'SI technique', href: '/si-technique', icon: <Server className="w-5 h-5" /> },
    { label: 'Conformité', href: '/conformite', icon: <FileCheck2 className="w-5 h-5" /> },
    { label: 'Revue des droits', href: '/revues', icon: <ClipboardList className="w-5 h-5" /> },
    { label: 'Traçabilité', href: '/tracabilite', icon: <GitBranch className="w-5 h-5" /> },
    { label: 'Journal d\'audit', href: '/audit', icon: <ScrollText className="w-5 h-5" /> },
    { label: 'Paramétrage', href: '/parametrage', icon: <SlidersHorizontal className="w-5 h-5" /> },
    { label: 'Réconciliation', href: '/reconciliation', icon: <ScanSearch className="w-5 h-5" /> },
    { label: 'Journaux d\'activité', href: '/journaux-activite', icon: <FileSpreadsheet className="w-5 h-5" /> },
    { label: 'Attributions réelles', href: '/attributions-reelles', icon: <Users className="w-5 h-5" /> },
  ]
}

export function Sidebar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const role = (session?.user as any)?.role ?? 'DEMANDEUR'
  const userName = session?.user?.name ?? 'Utilisateur'
  const navItems = getNavItems(role)

  const roleLabels: Record<string, string> = {
    DEMANDEUR: 'Demandeur',
    RESPONSABLE: 'Responsable hiérarchique',
    RSSI: 'RSSI',
    ADMIN_SI: 'Administrateur SI',
  }

  const sidebarContent = (
    <>
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <h2 className="text-sm font-display font-bold text-white truncate">DSI Habilitations</h2>
            <p className="text-xs text-white/60 truncate">{roleLabels[role] ?? role}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item: NavItem) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                isActive
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              )}
            >
              {item.icon}
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        {!collapsed && (
          <div className="px-3 py-2">
            <p className="text-xs text-white/60 truncate">{userName}</p>
            <p className="text-xs text-white/40 truncate">{session?.user?.email ?? ''}</p>
          </div>
        )}
        <button
          onClick={() => signOut({ redirectTo: '/login' })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-all w-full"
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-primary text-primary-foreground shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:relative z-40 h-screen flex flex-col bg-gradient-to-b from-[hsl(218,53%,26%)] to-[hsl(218,53%,18%)] transition-all duration-300',
          collapsed ? 'w-[72px]' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {sidebarContent}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-8 w-6 h-6 rounded-full bg-primary text-primary-foreground items-center justify-center shadow-md hover:scale-110 transition-transform"
        >
          {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>
      </aside>
    </>
  )
}
