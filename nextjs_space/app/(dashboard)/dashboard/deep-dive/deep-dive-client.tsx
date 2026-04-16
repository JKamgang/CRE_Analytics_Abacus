'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Building2, TrendingUp, Package, CalendarDays, BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { RegionFilter } from '@/components/dashboard/region-filter'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, AreaChart, Area } from 'recharts'

const SECTORS = [
  { value: 'all', label: 'All Sectors', icon: Building2 },
  { value: 'multifamily', label: 'Multifamily', icon: Building2 },
  { value: 'office', label: 'Office', icon: Building2 },
  { value: 'industrial', label: 'Industrial', icon: Package },
  { value: 'retail', label: 'Retail', icon: Building2 },
  { value: 'hotel', label: 'Hotel', icon: Building2 },
  { value: 'mixed_use', label: 'Mixed Use', icon: Building2 },
]

const STATUS_COLORS: Record<string, string> = {
  completed: '#22c55e',
  under_construction: '#eab308',
  pipeline: '#3b82f6',
}

export function DeepDiveClient() {
  const [region, setRegion] = useState('all')
  const [sector, setSector] = useState('all')
  const [projects, setProjects] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const url = `/api/projects?region=${region}${sector !== 'all' ? `&sector=${sector}` : ''}`
      const res = await fetch(url).then((r: any) => r?.json?.()).catch(() => ({ projects: [] }))
      setProjects(res?.projects ?? [])
    } catch (err: any) {
      console.error('Deep-dive fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [region, sector])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const safeProjects = projects ?? []

  // Pipeline velocity by year
  const years = Array.from({ length: 17 }, (_: any, i: number) => 2014 + i)
  const velocityData = years.map((year: number) => {
    const yearProjects = safeProjects.filter((p: any) => (p?.deliveryYear ?? 0) === year)
    return {
      year: String(year),
      Completed: yearProjects.filter((p: any) => p?.status === 'completed')?.length ?? 0,
      'Under Construction': yearProjects.filter((p: any) => p?.status === 'under_construction')?.length ?? 0,
      Pipeline: yearProjects.filter((p: any) => p?.status === 'pipeline')?.length ?? 0,
    }
  }).filter((d: any) => (d?.Completed ?? 0) + (d?.['Under Construction'] ?? 0) + (d?.Pipeline ?? 0) > 0)

  // Unit density by region/sector
  const unitData = safeProjects
    .filter((p: any) => (p?.units ?? 0) > 0)
    .reduce((acc: any[], p: any) => {
      const key = `${(p?.region ?? '') === 'atlanta' ? 'ATL' : 'DC'} ${(p?.sector ?? '')?.replace?.('_', ' ') ?? ''}`
      const existing = acc.find((a: any) => a?.name === key)
      if (existing) {
        existing.units += p?.units ?? 0
        existing.projects += 1
      } else {
        acc.push({ name: key, units: p?.units ?? 0, projects: 1 })
      }
      return acc
    }, [])
    .sort((a: any, b: any) => (b?.units ?? 0) - (a?.units ?? 0))

  // Cumulative value over time
  const cumulativeData = years.reduce((acc: any[], year: number) => {
    const prev = acc?.[acc.length - 1]?.total ?? 0
    const yearValue = safeProjects
      .filter((p: any) => (p?.deliveryYear ?? 0) === year)
      .reduce((s: number, p: any) => s + (p?.value ?? 0), 0)
    acc.push({ year: String(year), total: prev + yearValue, annual: yearValue })
    return acc
  }, []).filter((d: any) => (d?.total ?? 0) > 0)

  // Summary stats
  const totalUnits = safeProjects.reduce((s: number, p: any) => s + (p?.units ?? 0), 0)
  const totalSqft = safeProjects.reduce((s: number, p: any) => s + (p?.sqft ?? 0), 0)
  const avgValue = safeProjects?.length ? Math.round(safeProjects.reduce((s: number, p: any) => s + (p?.value ?? 0), 0) / safeProjects.length) : 0

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Filters */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <RegionFilter selected={region} onChange={setRegion} />
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1 flex-wrap">
          {SECTORS.map((s: any) => (
            <button
              key={s?.value ?? ''}
              onClick={() => setSector(s?.value ?? 'all')}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-all',
                sector === s?.value
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {s?.label ?? ''}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Units', value: totalUnits?.toLocaleString?.() ?? '0', icon: Building2, color: 'text-blue-500' },
          { label: 'Total Sq Ft', value: `${((totalSqft ?? 0) / 1000000)?.toFixed?.(1) ?? '0'}M`, icon: Package, color: 'text-green-500' },
          { label: 'Avg Project Value', value: `$${avgValue}M`, icon: TrendingUp, color: 'text-amber-500' },
        ].map((stat: any, i: number) => {
          const Icon = stat?.icon ?? Building2
          return (
            <motion.div
              key={stat?.label ?? i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-card rounded-xl p-4 flex items-center gap-3"
              style={{ boxShadow: 'var(--shadow-sm)' }}
            >
              <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                <Icon className={cn('w-5 h-5', stat?.color ?? '')} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{stat?.label ?? ''}</p>
                <p className="font-mono text-lg font-bold text-foreground">{stat?.value ?? '0'}</p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pipeline Velocity */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <h3 className="font-display text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Pipeline Velocity
            </h3>
            <div className="h-[280px]">
              {loading ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground animate-pulse">Loading...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={velocityData} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
                    <XAxis dataKey="year" tickLine={false} tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={50} />
                    <YAxis tickLine={false} tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                    <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="Completed" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="Under Construction" stackId="a" fill="#eab308" />
                    <Bar dataKey="Pipeline" stackId="a" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </motion.div>

        {/* Cumulative Growth */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <h3 className="font-display text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> Cumulative Growth ($M)
            </h3>
            <div className="h-[280px]">
              {loading ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground animate-pulse">Loading...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cumulativeData} margin={{ top: 5, right: 10, left: 10, bottom: 25 }}>
                    <XAxis dataKey="year" tickLine={false} tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={50} />
                    <YAxis tickLine={false} tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                    <Area type="monotone" dataKey="total" stroke="#60B5FF" fill="#60B5FF" fillOpacity={0.15} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Unit Density + Delivery Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Unit Density */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <h3 className="font-display text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-primary" /> Unit Density by Sector
            </h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={unitData?.slice?.(0, 8) ?? []} layout="vertical" margin={{ top: 5, right: 10, left: 80, bottom: 5 }}>
                  <XAxis type="number" tickLine={false} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tickLine={false} tick={{ fontSize: 10 }} width={75} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                  <Bar dataKey="units" fill="#80D8C3" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* Delivery Schedule Table */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <h3 className="font-display text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-primary" /> Delivery Schedule
            </h3>
            <div className="overflow-y-auto max-h-[280px]">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-card">
                  <tr className="border-b border-border">
                    <th className="text-left py-2 px-2 text-muted-foreground font-medium">Project</th>
                    <th className="text-left py-2 px-2 text-muted-foreground font-medium">Region</th>
                    <th className="text-left py-2 px-2 text-muted-foreground font-medium">Year</th>
                    <th className="text-right py-2 px-2 text-muted-foreground font-medium">Value</th>
                    <th className="text-left py-2 px-2 text-muted-foreground font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(safeProjects ?? []).slice(0, 15).map((p: any, i: number) => (
                    <tr key={p?.id ?? i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="py-2 px-2 font-medium text-foreground truncate max-w-[150px]" title={p?.name ?? ''}>
                        {p?.name ?? 'Unknown'}
                      </td>
                      <td className="py-2 px-2 text-muted-foreground">
                        {(p?.region ?? '') === 'atlanta' ? 'ATL' : 'DC'}
                      </td>
                      <td className="py-2 px-2 font-mono text-muted-foreground">{p?.deliveryYear ?? '-'}</td>
                      <td className="text-right py-2 px-2 font-mono text-foreground">
                        ${p?.value ?? 0}M
                      </td>
                      <td className="py-2 px-2">
                        <span
                          className="inline-block w-2 h-2 rounded-full mr-1"
                          style={{ backgroundColor: STATUS_COLORS?.[p?.status ?? ''] ?? '#6b7280' }}
                        />
                        <span className="text-muted-foreground">{(p?.status ?? '')?.replace?.('_', ' ') ?? ''}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
