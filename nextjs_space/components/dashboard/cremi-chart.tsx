'use client'

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts'

interface CremiEntry {
  region: string
  date: string
  value: number
  delta: number | null
}

export function CremiChart({ data, loading }: { data: CremiEntry[]; loading: boolean }) {
  const safeData = data ?? []

  // Pivot: group by year, columns for each region
  const years = [...new Set(safeData.map((d: any) => new Date(d?.date ?? '2020-01-01').getFullYear()))]?.sort?.() ?? []
  const chartData = years.map((year: number) => {
    const atlEntry = safeData.find((d: any) => d?.region === 'atlanta' && new Date(d?.date ?? '').getFullYear() === year)
    const dcEntry = safeData.find((d: any) => d?.region === 'dc' && new Date(d?.date ?? '').getFullYear() === year)
    return {
      year: String(year),
      Atlanta: atlEntry?.value ?? null,
      'Washington DC': dcEntry?.value ?? null,
    }
  })

  if (loading) {
    return (
      <div className="bg-card rounded-xl p-5 h-[350px] flex items-center justify-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <div className="animate-pulse text-muted-foreground text-sm">Loading chart...</div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <h3 className="font-display text-sm font-semibold text-foreground mb-4">CREMI Index Trend</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <XAxis dataKey="year" tickLine={false} tick={{ fontSize: 10 }} />
            <YAxis tickLine={false} tick={{ fontSize: 10 }} domain={[30, 80]} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))' }} />
            <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="Atlanta" stroke="#60B5FF" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="Washington DC" stroke="#FF9149" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
