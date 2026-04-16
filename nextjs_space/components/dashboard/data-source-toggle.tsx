'use client'

import { useState, useEffect } from 'react'
import { Database, Cloud } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DataSourceToggle() {
  const [mode, setMode] = useState<string>('csv')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/data-source')
      .then((r: any) => r?.json?.())
      .then((data: any) => setMode(data?.mode ?? 'csv'))
      .catch(() => setMode('csv'))
  }, [])

  const toggleMode = async () => {
    const newMode = mode === 'csv' ? 'api' : 'csv'
    setLoading(true)
    try {
      await fetch('/api/data-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: newMode }),
      })
      setMode(newMode)
    } catch (err: any) {
      console.error('Toggle error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={toggleMode}
      disabled={loading}
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
        mode === 'api'
          ? 'bg-primary/10 text-primary border-primary/20'
          : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
      )}
    >
      {mode === 'api' ? <Cloud className="w-3.5 h-3.5" /> : <Database className="w-3.5 h-3.5" />}
      {mode === 'api' ? 'Live API' : 'CSV Data'}
    </button>
  )
}
