'use client'

import { Calendar, Play, Pause } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'

export function TimeSlider({
  min,
  max,
  value,
  onChange,
}: {
  min: number
  max: number
  value: number
  onChange: (v: number) => void
}) {
  const [playing, setPlaying] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(() => {
        onChange((value ?? min) >= (max ?? 2030) ? (min ?? 2010) : (value ?? min) + 1)
      }, 800)
    } else {
      if (intervalRef?.current) clearInterval(intervalRef.current)
    }
    return () => {
      if (intervalRef?.current) clearInterval(intervalRef.current)
    }
  }, [playing, value, min, max, onChange])

  return (
    <div className="flex items-center gap-3 bg-card rounded-xl px-4 py-3" style={{ boxShadow: 'var(--shadow-sm)' }}>
      <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
      <button
        onClick={() => setPlaying(!playing)}
        className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 transition-colors flex-shrink-0"
      >
        {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
      </button>
      <input
        type="range"
        min={min ?? 2010}
        max={max ?? 2030}
        value={value ?? min ?? 2010}
        onChange={(e: any) => {
          setPlaying(false)
          onChange?.(parseInt(e?.target?.value ?? String(min ?? 2010), 10))
        }}
        className="flex-1 h-1.5 bg-muted rounded-full appearance-none cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:shadow-md"
      />
      <span className="font-mono text-sm font-bold text-foreground min-w-[40px] text-center">
        {value ?? min ?? 2010}
      </span>
    </div>
  )
}
