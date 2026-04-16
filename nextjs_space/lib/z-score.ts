export interface RegionMetrics {
  region: string
  totalValue: number
  projectCount: number
  avgValue: number
  totalUnits: number
  totalSqft: number
  pipelineCount: number
  completedCount: number
  constructionCount: number
}

export interface ZScoreResult {
  region: string
  metric: string
  rawValue: number
  zScore: number
  percentile: number
}

export function calculateZScore(value: number, mean: number, stdDev: number): number {
  if (stdDev === 0) return 0
  return (value - mean) / stdDev
}

export function calculateMean(values: number[]): number {
  const safeValues = values ?? []
  if (safeValues.length === 0) return 0
  return safeValues.reduce((sum: number, v: number) => sum + v, 0) / safeValues.length
}

export function calculateStdDev(values: number[]): number {
  const safeValues = values ?? []
  if (safeValues.length === 0) return 0
  const mean = calculateMean(safeValues)
  const squaredDiffs = safeValues.map((v: number) => Math.pow(v - mean, 2))
  return Math.sqrt(squaredDiffs.reduce((sum: number, v: number) => sum + v, 0) / safeValues.length)
}

export function zScoreToPercentile(zScore: number): number {
  // Approximation using error function
  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911
  const sign = zScore < 0 ? -1 : 1
  const x = Math.abs(zScore) / Math.sqrt(2)
  const t = 1 / (1 + p * x)
  const y = 1 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)
  return Math.round((0.5 * (1 + sign * y)) * 10000) / 100
}

export function normalizeMetrics(regions: RegionMetrics[]): ZScoreResult[] {
  const safeRegions = regions ?? []
  const metrics = ['totalValue', 'projectCount', 'avgValue', 'totalUnits', 'totalSqft', 'pipelineCount'] as const
  const results: ZScoreResult[] = []

  for (const metric of metrics) {
    const values = safeRegions.map((r: RegionMetrics) => (r as any)?.[metric] ?? 0)
    const mean = calculateMean(values)
    const stdDev = calculateStdDev(values)

    for (const region of safeRegions) {
      const rawValue = (region as any)?.[metric] ?? 0
      const zScore = calculateZScore(rawValue, mean, stdDev)
      results.push({
        region: region?.region ?? 'unknown',
        metric,
        rawValue,
        zScore: Math.round(zScore * 100) / 100,
        percentile: zScoreToPercentile(zScore),
      })
    }
  }

  return results
}
