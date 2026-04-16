'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { DollarSign, Activity, TrendingUp, Gauge } from 'lucide-react'
import { cn } from '@/lib/utils'

interface KPIData {
  totalValue: number
  activePipeline: number
  growthMomentum: number
  growthPressure: {
    index: number
    category: string
    components: {
      permitScore: number
      cremiScore: number
      absorptionScore: number
    }
  }
}

function AnimatedNumber({ value, prefix, suffix, decimals }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [display, setDisplay] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    const safeVal = value ?? 0
    const duration = 1500
    const startTime = Date.now()
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(safeVal * eased)
      if (progress < 1) requestAnimationFrame(animate)
      else setDisplay(safeVal)
    }
    requestAnimationFrame(animate)
  }, [value, inView])

  return (
    <span ref={ref} className="font-mono font-bold">
      {prefix ?? ''}{(decimals ?? 0) > 0 ? display?.toFixed?.(decimals) ?? '0' : Math.round(display)?.toLocaleString?.() ?? '0'}{suffix ?? ''}
    </span>
  )
}

const categoryColors: Record<string, string> = {
  low: 'text-green-600 bg-green-50 dark:bg-green-950/30',
  moderate: 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/30',
  high: 'text-orange-600 bg-orange-50 dark:bg-orange-950/30',
  very_high: 'text-red-600 bg-red-50 dark:bg-red-950/30',
}

export function KPICards({ data, loading }: { data: KPIData | null; loading: boolean }) {
  const safeData = data ?? { totalValue: 0, activePipeline: 0, growthMomentum: 0, growthPressure: { index: 0, category: 'low', components: { permitScore: 0, cremiScore: 0, absorptionScore: 0 } } }

  const cards = [
    {
      label: 'Total Project Value',
      value: safeData?.totalValue ?? 0,
      prefix: '$',
      suffix: 'M',
      icon: DollarSign,
      color: 'text-[var(--cre-blue)]',
      bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    },
    {
      label: 'Active Pipeline',
      value: safeData?.activePipeline ?? 0,
      suffix: ' Projects',
      icon: Activity,
      color: 'text-[var(--cre-green)]',
      bgColor: 'bg-green-50 dark:bg-green-950/30',
    },
    {
      label: 'Growth Momentum',
      value: safeData?.growthMomentum ?? 0,
      suffix: '%',
      icon: TrendingUp,
      color: 'text-[var(--cre-teal)]',
      bgColor: 'bg-teal-50 dark:bg-teal-950/30',
    },
    {
      label: 'Growth Pressure Index',
      value: safeData?.growthPressure?.index ?? 0,
      decimals: 1,
      icon: Gauge,
      color: 'text-[var(--cre-amber)]',
      bgColor: categoryColors?.[safeData?.growthPressure?.category ?? 'low'] ?? 'bg-gray-50',
      badge: (safeData?.growthPressure?.category ?? 'low')?.replace?.('_', ' ') ?? 'low',
    },
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i: number) => (
          <div key={i} className="bg-card rounded-xl p-5 animate-pulse" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div className="h-4 bg-muted rounded w-24 mb-3" />
            <div className="h-8 bg-muted rounded w-32" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card: any, i: number) => {
        const Icon = card?.icon ?? DollarSign
        return (
          <motion.div
            key={card?.label ?? i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="bg-card rounded-xl p-5 hover:translate-y-[-2px] transition-transform duration-200"
            style={{ boxShadow: 'var(--shadow-md)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {card?.label ?? ''}
              </span>
              <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', card?.bgColor ?? '')}>
                <Icon className={cn('w-4 h-4', card?.color ?? '')} />
              </div>
            </div>
            <div className="text-2xl">
              <AnimatedNumber
                value={card?.value ?? 0}
                prefix={card?.prefix}
                suffix={card?.suffix}
                decimals={card?.decimals}
              />
            </div>
            {card?.badge && (
              <span className={cn(
                'inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide',
                card?.bgColor ?? ''
              )}>
                {card?.badge}
              </span>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}
