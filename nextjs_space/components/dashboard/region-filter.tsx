'use client'

import { cn } from '@/lib/utils'
import { MapPin } from 'lucide-react'

const regions = [
  { value: 'all', label: 'All Regions' },
  { value: 'atlanta', label: 'Atlanta' },
  { value: 'dc', label: 'Washington DC' },
]

export function RegionFilter({ selected, onChange }: { selected: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
      {regions.map((r: any) => (
        <button
          key={r?.value ?? ''}
          onClick={() => onChange?.(r?.value ?? 'all')}
          className={cn(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all',
            selected === r?.value
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <MapPin className="w-3 h-3" />
          {r?.label ?? ''}
        </button>
      ))}
    </div>
  )
}
