'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { GraduationCap, BookOpen, Brain, ChevronDown, ChevronUp, Database, TrendingUp, BarChart3, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AIChatPanel } from '@/components/dashboard/ai-chat'

interface AccordionItem {
  title: string
  icon: any
  content: string
}

const tutorials: AccordionItem[] = [
  {
    title: 'Understanding Z-Score Normalization',
    icon: BarChart3,
    content: `Z-Score normalization standardizes data points relative to their distribution mean and standard deviation.

**Formula:** Z = (X - μ) / σ

Where:
• X = individual data point
• μ = population mean
• σ = population standard deviation

**In CRE Context:**
When comparing Atlanta and DC markets, raw numbers can be misleading due to market size differences. Z-scores tell us how many standard deviations a metric is from the average across both markets.

• Z > 0: Above average performance
• Z < 0: Below average performance
• Z > 2: Exceptionally high (top 2.5%)

This allows fair comparison of total project value, pipeline counts, and unit density between the two very different metro areas.`,
  },
  {
    title: 'Growth Pressure Index Explained',
    icon: TrendingUp,
    content: `The Growth Pressure Index (GPI) is a composite metric that measures development intensity in a CRE market.

**Components:**
1. **Permit Intensity (40% weight):** Number of active permits per square mile. Higher density = more pressure.
2. **CREMI Delta (35% weight):** Change in Commercial Real Estate Market Index. Positive delta = market strengthening.
3. **Absorption Rate (25% weight):** Ratio of completed projects to total pipeline. Higher = stronger demand.

**Categories:**
• Low (0-25): Stable market, manageable growth
• Moderate (25-50): Healthy development activity
• High (50-75): Significant growth pressure, watch for oversupply
• Very High (75+): Potential overheating, elevated risk

The GPI helps investors and developers gauge market timing and risk exposure.`,
  },
  {
    title: 'Data Sources & Methodology',
    icon: Database,
    content: `**Atlanta Regional Commission (ARC) Open Data Hub**
URL: opendata.atlantaregional.com
• Building permits and development tracking
• Updated quarterly with GIS coordinates
• Covers 11-county metro Atlanta region

**Washington DC WDCEP**
• ArcGIS GeoService API for development projects
• Tracks all major CRE developments in DC metro
• Includes Arlington, Fairfax, and Montgomery County

**CREMI (Commercial Real Estate Market Index)**
• Published by the Atlanta Federal Reserve
• Composite of rent growth, vacancy, construction, and transaction volume
• Scale: 0-100 where 50 = historical average
• Updated quarterly with national and metro-level data

**Data Refresh:** CSV fallback data is updated monthly. Live API connections pull real-time when available.`,
  },
]

const quickQuestions = [
  'What is the current Growth Pressure Index for Atlanta vs DC?',
  'Which sector has the most pipeline activity?',
  'Explain the CREMI trend over the last 5 years.',
  'How does Z-score normalization help compare these markets?',
  'What are the top development projects by value?',
  'Analyze the multifamily sector pipeline velocity.',
]

export function LearningHubClient() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Quick questions + AI chat */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* AI Chat Panel - takes 3 cols */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-3"
        >
          <AIChatPanel quickQuestions={quickQuestions} />
        </motion.div>

        {/* Quick reference cards - takes 2 cols */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 space-y-4"
        >
          <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-primary" />
              <h3 className="font-display text-sm font-semibold text-foreground">Quick Reference</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'CREMI', desc: 'Commercial Real Estate Market Index (0-100)', color: 'bg-blue-500' },
                { label: 'GPI', desc: 'Growth Pressure Index (composite metric)', color: 'bg-green-500' },
                { label: 'Z-Score', desc: 'Standard deviations from cross-market mean', color: 'bg-amber-500' },
                { label: 'Pipeline', desc: 'Under construction + planned projects', color: 'bg-purple-500' },
              ].map((item: any, i: number) => (
                <div key={i} className="flex items-start gap-2">
                  <div className={cn('w-2 h-2 rounded-full mt-1.5 flex-shrink-0', item?.color ?? '')} />
                  <div>
                    <span className="text-xs font-semibold text-foreground">{item?.label ?? ''}</span>
                    <p className="text-[10px] text-muted-foreground">{item?.desc ?? ''}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card rounded-xl p-5" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-primary" />
              <h3 className="font-display text-sm font-semibold text-foreground">AI Model Cascade</h3>
            </div>
            <div className="space-y-2">
              {[
                { name: 'Gemini 2.5 Flash', role: 'Primary', status: 'active' },
                { name: 'GPT-5.4 Mini', role: 'Fallback #1', status: 'standby' },
                { name: 'Llama 3.1 8B', role: 'Fallback #2', status: 'standby' },
              ].map((model: any, i: number) => (
                <div key={i} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      model?.status === 'active' ? 'bg-green-500' : 'bg-muted-foreground/30'
                    )} />
                    <span className="text-xs text-foreground">{model?.name ?? ''}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">{model?.role ?? ''}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Interactive Tutorials */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-primary" />
          <h2 className="font-display text-base font-bold text-foreground">Interactive Tutorials</h2>
        </div>
        <div className="space-y-3">
          {tutorials.map((tutorial: AccordionItem, i: number) => {
            const isOpen = openIndex === i
            const Icon = tutorial?.icon ?? GraduationCap
            return (
              <div key={i} className="bg-card rounded-xl overflow-hidden transition-all" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm font-semibold text-foreground">{tutorial?.title ?? ''}</span>
                  </div>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="px-4 pb-4"
                  >
                    <div className="pl-11 text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                      {tutorial?.content ?? ''}
                    </div>
                  </motion.div>
                )}
              </div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
