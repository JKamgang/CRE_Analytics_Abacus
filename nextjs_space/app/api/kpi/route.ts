export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { normalizeMetrics, type RegionMetrics } from '@/lib/z-score'
import { calculateGrowthPressure } from '@/lib/growth-pressure'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request?.url ?? 'http://localhost')
    const region = searchParams?.get('region') ?? 'all'

    const where: any = {}
    if (region && region !== 'all') where.region = region

    // Get all projects
    const projects = await prisma.project.findMany({ where })
    const safeProjects = projects ?? []

    // Calculate KPIs
    const totalValue = safeProjects.reduce((sum: number, p: any) => sum + (p?.value ?? 0), 0)
    const activePipeline = safeProjects.filter((p: any) =>
      p?.status === 'under_construction' || p?.status === 'pipeline'
    )?.length ?? 0
    const completedCount = safeProjects.filter((p: any) => p?.status === 'completed')?.length ?? 0
    const totalCount = safeProjects?.length ?? 0

    // Growth momentum: pipeline % of total
    const growthMomentum = totalCount > 0 ? Math.round((activePipeline / totalCount) * 100) : 0

    // Sector distribution
    const sectors = ['multifamily', 'office', 'industrial', 'retail', 'hotel', 'mixed_use']
    const sectorDistribution = sectors.map((s: string) => ({
      sector: s,
      count: safeProjects.filter((p: any) => p?.sector === s)?.length ?? 0,
      value: Math.round(safeProjects.filter((p: any) => p?.sector === s)
        .reduce((sum: number, p: any) => sum + (p?.value ?? 0), 0)),
    }))

    // Delivery pipeline by year
    const years = Array.from({ length: 17 }, (_: any, i: number) => 2014 + i)
    const deliveryPipeline = years.map((year: number) => {
      const yearProjects = safeProjects.filter((p: any) => (p?.deliveryYear ?? 0) === year)
      return {
        year,
        count: yearProjects?.length ?? 0,
        value: Math.round(yearProjects.reduce((sum: number, p: any) => sum + (p?.value ?? 0), 0)),
        units: yearProjects.reduce((sum: number, p: any) => sum + (p?.units ?? 0), 0),
      }
    })

    // Z-Score comparison between regions
    const atlantaProjects = (await prisma.project.findMany({ where: { region: 'atlanta' } })) ?? []
    const dcProjects = (await prisma.project.findMany({ where: { region: 'dc' } })) ?? []

    const regionMetrics: RegionMetrics[] = [
      {
        region: 'atlanta',
        totalValue: atlantaProjects.reduce((s: number, p: any) => s + (p?.value ?? 0), 0),
        projectCount: atlantaProjects?.length ?? 0,
        avgValue: atlantaProjects?.length ? atlantaProjects.reduce((s: number, p: any) => s + (p?.value ?? 0), 0) / atlantaProjects.length : 0,
        totalUnits: atlantaProjects.reduce((s: number, p: any) => s + (p?.units ?? 0), 0),
        totalSqft: atlantaProjects.reduce((s: number, p: any) => s + (p?.sqft ?? 0), 0),
        pipelineCount: atlantaProjects.filter((p: any) => p?.status !== 'completed')?.length ?? 0,
        completedCount: atlantaProjects.filter((p: any) => p?.status === 'completed')?.length ?? 0,
        constructionCount: atlantaProjects.filter((p: any) => p?.status === 'under_construction')?.length ?? 0,
      },
      {
        region: 'dc',
        totalValue: dcProjects.reduce((s: number, p: any) => s + (p?.value ?? 0), 0),
        projectCount: dcProjects?.length ?? 0,
        avgValue: dcProjects?.length ? dcProjects.reduce((s: number, p: any) => s + (p?.value ?? 0), 0) / dcProjects.length : 0,
        totalUnits: dcProjects.reduce((s: number, p: any) => s + (p?.units ?? 0), 0),
        totalSqft: dcProjects.reduce((s: number, p: any) => s + (p?.sqft ?? 0), 0),
        pipelineCount: dcProjects.filter((p: any) => p?.status !== 'completed')?.length ?? 0,
        completedCount: dcProjects.filter((p: any) => p?.status === 'completed')?.length ?? 0,
        constructionCount: dcProjects.filter((p: any) => p?.status === 'under_construction')?.length ?? 0,
      },
    ]

    const zScores = normalizeMetrics(regionMetrics)

    // Growth Pressure Index
    const latestCremi = await prisma.cremiIndex.findMany({
      where: region !== 'all' ? { region } : undefined,
      orderBy: { date: 'desc' },
      take: 2,
    })
    const cremiDelta = (latestCremi ?? [])?.[0]?.delta ?? 0

    const growthPressure = calculateGrowthPressure({
      permitIntensity: activePipeline / (region === 'dc' ? 68 : 134),
      cremiDelta,
      absorptionRate: completedCount / Math.max(totalCount, 1),
    })

    return NextResponse.json({
      totalValue: Math.round(totalValue),
      activePipeline,
      growthMomentum,
      growthPressure,
      totalProjects: totalCount,
      completedCount,
      sectorDistribution,
      deliveryPipeline,
      zScores,
      regionMetrics,
    })
  } catch (error: any) {
    console.error('KPI API error:', error)
    return NextResponse.json(
      { error: error?.message ?? 'Failed to compute KPIs' },
      { status: 500 }
    )
  }
}
