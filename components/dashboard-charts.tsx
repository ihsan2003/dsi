'use client'

import dynamic from 'next/dynamic'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react'

const RechartsBarChart = dynamic(() => import('./charts/bar-chart'), { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-muted-foreground">Chargement...</div> })
const RechartsPieChart = dynamic(() => import('./charts/pie-chart'), { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-muted-foreground">Chargement...</div> })

interface Props {
  parMois: Array<{ mois: string; total: number }>
  parNiveau: Array<{ niveau: string; count: number }>
}

export function DashboardCharts({ parMois, parNiveau }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Évolution des demandes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <RechartsBarChart data={parMois} />
          </div>
        </CardContent>
      </Card>
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-primary" />
            Répartition par niveau
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <RechartsPieChart data={parNiveau} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
