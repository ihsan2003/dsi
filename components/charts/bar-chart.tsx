'use client'

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'

interface Props {
  data: Array<{ mois: string; total: number }>
}

export default function DashboardBarChart({ data }: Props) {
  const chartData = (data ?? []).map((d: any) => ({
    mois: d?.mois ?? '',
    total: d?.total ?? 0,
  }))

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
        <XAxis
          dataKey="mois"
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Mois', position: 'insideBottom', offset: -15, style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <YAxis
          tickLine={false}
          tick={{ fontSize: 10 }}
          allowDecimals={false}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Bar dataKey="total" fill="#60B5FF" radius={[4, 4, 0, 0]} name="Demandes" />
      </BarChart>
    </ResponsiveContainer>
  )
}
