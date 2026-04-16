'use client'

import { cn } from '@/lib/utils'
import { BarChart3 } from 'lucide-react'

const METRIC_LABELS: Record<string, string> = {
  totalValue: 'Total Value',
  projectCount: 'Project Count',
  avgValue: 'Avg Value',
  totalUnits: 'Total Units',
  totalSqft: 'Total Sq Ft',
  pipelineCount: 'Pipeline Count',
}

interface ZScoreEntry {
  region: string
  metric: string
  rawValue: number
  zScore: number
  percentile: number
}

export function ZScoreTable({ data, loading }: { data: ZScoreEntry[]; loading: boolean }) {
  const safeData = data ?? []

  if (loading) {
    return (
      <div className="bg-card rounded-xl p-5 h-[350px] flex items-center justify-center" style={{ boxShadow: 'var(--shadow-sm)' }}>
        <div className="animate-pulse text-muted-foreground text-sm">Loading Z-Scores...</div>
      </div>
    )
  }

  const metrics = [...new Set(safeData.map((d: any) => d?.metric ?? ''))]

  return (
    <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-4 h-4 text-primary" />
        <h3 className="font-display text-sm font-semibold text-foreground">Z-Score Comparison</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-2 text-muted-foreground font-medium">Metric</th>
              <th className="text-right py-2 px-2 text-muted-foreground font-medium">Atlanta Z</th>
              <th className="text-right py-2 px-2 text-muted-foreground font-medium">DC Z</th>
              <th className="text-right py-2 px-2 text-muted-foreground font-medium">ATL %ile</th>
              <th className="text-right py-2 px-2 text-muted-foreground font-medium">DC %ile</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((metric: string) => {
              const atlEntry = safeData.find((d: any) => d?.metric === metric && d?.region === 'atlanta')
              const dcEntry = safeData.find((d: any) => d?.metric === metric && d?.region === 'dc')
              return (
                <tr key={metric} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-2 px-2 font-medium text-foreground">
                    {METRIC_LABELS?.[metric] ?? metric}
                  </td>
                  <td className={cn('text-right py-2 px-2 font-mono',
                    (atlEntry?.zScore ?? 0) > 0 ? 'text-green-600' : (atlEntry?.zScore ?? 0) < 0 ? 'text-red-500' : 'text-muted-foreground'
                  )}>
                    {(atlEntry?.zScore ?? 0) > 0 ? '+' : ''}{atlEntry?.zScore?.toFixed?.(2) ?? '0.00'}
                  </td>
                  <td className={cn('text-right py-2 px-2 font-mono',
                    (dcEntry?.zScore ?? 0) > 0 ? 'text-green-600' : (dcEntry?.zScore ?? 0) < 0 ? 'text-red-500' : 'text-muted-foreground'
                  )}>
                    {(dcEntry?.zScore ?? 0) > 0 ? '+' : ''}{dcEntry?.zScore?.toFixed?.(2) ?? '0.00'}
                  </td>
                  <td className="text-right py-2 px-2 font-mono text-muted-foreground">
                    {atlEntry?.percentile?.toFixed?.(1) ?? '50.0'}%
                  </td>
                  <td className="text-right py-2 px-2 font-mono text-muted-foreground">
                    {dcEntry?.percentile?.toFixed?.(1) ?? '50.0'}%
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
