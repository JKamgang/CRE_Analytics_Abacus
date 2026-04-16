'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { KPICards } from '@/components/dashboard/kpi-cards'
import { CREMap } from '@/components/dashboard/map-container'
import { TimeSlider } from '@/components/dashboard/time-slider'
import { SectorChart } from '@/components/dashboard/sector-chart'
import { PipelineChart } from '@/components/dashboard/pipeline-chart'
import { CremiChart } from '@/components/dashboard/cremi-chart'
import { RegionFilter } from '@/components/dashboard/region-filter'
import { ZScoreTable } from '@/components/dashboard/z-score-table'

export function ExecutivePulseClient() {
  const [region, setRegion] = useState('all')
  const [selectedYear, setSelectedYear] = useState(2026)
  const [kpiData, setKpiData] = useState<any>(null)
  const [projects, setProjects] = useState<any[]>([])
  const [cremiData, setCremiData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [kpiRes, projRes, cremiRes] = await Promise.all([
        fetch(`/api/kpi?region=${region}`).then((r: any) => r?.json?.()).catch(() => null),
        fetch(`/api/projects?region=${region}`).then((r: any) => r?.json?.()).catch(() => null),
        fetch(`/api/cremi?region=${region}`).then((r: any) => r?.json?.()).catch(() => null),
      ])
      setKpiData(kpiRes ?? null)
      setProjects(projRes?.projects ?? [])
      setCremiData(cremiRes?.data ?? [])
    } catch (err: any) {
      console.error('Fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [region])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Filters row */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <RegionFilter selected={region} onChange={setRegion} />
      </div>

      {/* KPI Cards */}
      <KPICards data={kpiData} loading={loading} />

      {/* Map + Time Slider */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-3"
      >
        <TimeSlider min={2014} max={2030} value={selectedYear} onChange={setSelectedYear} />
        <div className="bg-card rounded-xl overflow-hidden h-[450px]" style={{ boxShadow: 'var(--shadow-md)' }}>
          <CREMap projects={projects} selectedYear={selectedYear} />
        </div>
      </motion.div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <SectorChart data={kpiData?.sectorDistribution ?? []} loading={loading} />
        </motion.div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
          <PipelineChart data={kpiData?.deliveryPipeline ?? []} loading={loading} />
        </motion.div>
      </div>

      {/* CREMI + Z-Score row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <CremiChart data={cremiData} loading={loading} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <ZScoreTable data={kpiData?.zScores ?? []} loading={loading} />
        </motion.div>
      </div>
    </div>
  )
}
