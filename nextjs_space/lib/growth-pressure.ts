export interface GrowthPressureInput {
  permitIntensity: number   // permits per sq mile
  cremiDelta: number        // CREMI index change
  absorptionRate: number    // market absorption %
}

export interface GrowthPressureResult {
  index: number
  category: 'low' | 'moderate' | 'high' | 'very_high'
  components: {
    permitScore: number
    cremiScore: number
    absorptionScore: number
  }
}

export function calculateGrowthPressure(input: GrowthPressureInput): GrowthPressureResult {
  const safeInput = input ?? { permitIntensity: 0, cremiDelta: 0, absorptionRate: 0 }
  
  // Normalize each component to 0-100 scale
  const permitScore = Math.min(100, Math.max(0, (safeInput?.permitIntensity ?? 0) * 10))
  const cremiScore = Math.min(100, Math.max(0, ((safeInput?.cremiDelta ?? 0) + 5) * 10))
  const absorptionScore = Math.min(100, Math.max(0, (safeInput?.absorptionRate ?? 0) * 100))

  // Weighted combination
  const index = Math.round((permitScore * 0.4 + cremiScore * 0.35 + absorptionScore * 0.25) * 100) / 100

  let category: 'low' | 'moderate' | 'high' | 'very_high' = 'low'
  if (index >= 75) category = 'very_high'
  else if (index >= 50) category = 'high'
  else if (index >= 25) category = 'moderate'

  return {
    index,
    category,
    components: {
      permitScore: Math.round(permitScore * 100) / 100,
      cremiScore: Math.round(cremiScore * 100) / 100,
      absorptionScore: Math.round(absorptionScore * 100) / 100,
    },
  }
}

export function calculateCumulativeGrowth(
  projects: Array<{ deliveryYear?: number | null; value?: number | null; units?: number | null }>,
  startYear: number,
  endYear: number
): Array<{ year: number; cumulativeValue: number; cumulativeUnits: number; annualValue: number; annualUnits: number }> {
  const safeProjects = projects ?? []
  const result: Array<{ year: number; cumulativeValue: number; cumulativeUnits: number; annualValue: number; annualUnits: number }> = []
  let cumulativeValue = 0
  let cumulativeUnits = 0

  for (let year = startYear; year <= endYear; year++) {
    const yearProjects = safeProjects.filter((p: any) => (p?.deliveryYear ?? 0) === year)
    const annualValue = yearProjects.reduce((sum: number, p: any) => sum + (p?.value ?? 0), 0)
    const annualUnits = yearProjects.reduce((sum: number, p: any) => sum + (p?.units ?? 0), 0)
    cumulativeValue += annualValue
    cumulativeUnits += annualUnits
    result.push({ year, cumulativeValue: Math.round(cumulativeValue * 100) / 100, cumulativeUnits, annualValue: Math.round(annualValue * 100) / 100, annualUnits })
  }

  return result
}
