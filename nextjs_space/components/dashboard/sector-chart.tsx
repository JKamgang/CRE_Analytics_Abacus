'use client'

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'

const COLORS = ['#60B5FF', '#FF9149', '#80D8C3', '#FF9898', '#A19AD3', '#FF90BB']

const SECTOR_LABELS: Record<string, string> = {
  multifamily: 'Multifamily',
  office: 'Office',
  industrial: 'Industrial',
  retail: 'Retail',
  hotel: 'Hotel',
  mixed_use: 'Mixed Use',
}

interface SectorData {
  sector: string
  count: number
  value: number
}

export function SectorChart({ data, loading }: { data: SectorData[]; loading: boolean }) {
  const safeData = (data ?? []).filter((d: any) => (d?.count ?? 0) > 0)
    .map((d: any) => ({
      name: SECTOR_LABELS?.[d?.sector ?? ''] ?? d?.sector ?? 'Unknown',
      value: d?.count ?? 0,
      totalValue: d?.value ?? 0,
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
      <h3 className="font-display text-sm font-semibold text-foreground mb-4">Sector Distribution</h3>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={safeData}
              cx="50%"
              cy="55%"
              innerRadius={55}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {safeData.map((_: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS?.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))' }}
              formatter={(value: any, name: any) => [`${value} projects`, name]}
            />
            <Legend
              verticalAlign="top"
              wrapperStyle={{ fontSize: 11 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
