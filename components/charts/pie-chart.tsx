'use client'

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'

const COLORS = ['#60B5FF', '#FF9149', '#FF6363']
const LABELS: Record<string, string> = { STANDARD: 'Standard', SENSIBLE: 'Sensible', PRIVILEGIE: 'Privilégié' }

interface Props {
  data: Array<{ niveau: string; count: number }>
}

export default function DashboardPieChart({ data }: Props) {
  const chartData = (data ?? []).map((d: any) => ({
    name: LABELS[d?.niveau] ?? d?.niveau ?? 'Inconnu',
    value: d?.count ?? 0,
  }))

  if (chartData.length === 0) {
    return <div className="h-full flex items-center justify-center text-muted-foreground text-sm">Aucune donnée</div>
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={4}
          dataKey="value"
        >
          {chartData.map((_: any, i: number) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
