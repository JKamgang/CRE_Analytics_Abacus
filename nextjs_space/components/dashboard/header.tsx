'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Download, FileSpreadsheet, FileText, Settings2, Sun, Moon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { DataSourceToggle } from './data-source-toggle'

const pageTitles: Record<string, { title: string; description: string }> = {
  '/dashboard': {
    title: 'Executive Pulse',
    description: 'Real-time overview of CRE growth metrics across Atlanta and Washington DC',
  },
  '/dashboard/deep-dive': {
    title: 'Growth Deep-Dive',
    description: 'Sector-specific analysis with pipeline velocity and delivery schedules',
  },
  '/dashboard/learning-hub': {
    title: 'Learning Hub',
    description: 'AI-assisted insights, data documentation, and interactive tutorials',
  },
}

export function DashboardHeader() {
  const pathname = usePathname() ?? '/dashboard'
  const { theme, setTheme } = useTheme()
  const [showExport, setShowExport] = useState(false)
  const pageInfo = pageTitles?.[pathname] ?? pageTitles['/dashboard'] ?? { title: 'Dashboard', description: '' }

  const handleExport = async (format: string) => {
    try {
      const url = `/api/export?format=${format}&region=all&dataset=projects`
      const resp = await fetch(url)
      if (!resp?.ok) throw new Error('Export failed')
      const blob = await resp.blob()
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `cre-data.${format === 'xlsx' ? 'xlsx' : 'csv'}`
      link.click()
      URL.revokeObjectURL(link.href)
    } catch (err: any) {
      console.error('Export error:', err)
    }
    setShowExport(false)
  }

  return (
    <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-md border-b border-border px-6 py-3">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-lg font-bold tracking-tight text-foreground">
            {pageInfo?.title ?? 'Dashboard'}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">{pageInfo?.description ?? ''}</p>
        </div>

        <div className="flex items-center gap-2">
          <DataSourceToggle />

          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExport(!showExport)}
              className="gap-1.5 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </Button>
            {showExport && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-card border border-border rounded-lg py-1 z-50" style={{ boxShadow: 'var(--shadow-lg)' }}>
                <button
                  onClick={() => handleExport('xlsx')}
                  className="flex items-center gap-2 w-full px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-green-600" />
                  Excel (.xlsx)
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="flex items-center gap-2 w-full px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  CSV (.csv)
                </button>
              </div>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-8 h-8 p-0"
          >
            <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  )
}
