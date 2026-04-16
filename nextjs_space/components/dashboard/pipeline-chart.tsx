'use client'

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts'

interface PipelineData {
  year: number
  count: number
  value: number
  units: number
}

export function PipelineChart({ data, loading }: { data: PipelineData[]; loading: boolean }) {
  const safeData = (data ?? []).filter((d: any) => (d?.count ?? 0) > 0)
    .map((d: any) => ({
      year: String(d?.year ?? ''),
      'Value ($M)': d?.value ?? 0,
      Projects: d?.count ?? 0,
    }))

  if (loading) {
    return (
      <div className="bg-card rounded-xl p-5 h-[350px] flex items-center justify-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <div className="animate-pulse text-muted-foreground text-sm">Loading chart...</div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <h3 className="font-display text-sm font-semibold text-foreground mb-4">Annual Delivery Pipeline</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={safeData} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
            <XAxis
              dataKey="year"
              tickLine={false}
              tick={{ fontSize: 10 }}
              angle={-45}
              textAnchor="end"
              height={50}
            />
            <YAxis
              tickLine={false}
              tick={{ fontSize: 10 }}
              label={{ value: 'Value ($M)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11 } }}
            />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))' }} />
            <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="Value ($M)" fill="#60B5FF" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Projects" fill="#80D8C3" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
