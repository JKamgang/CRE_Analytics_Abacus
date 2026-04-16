export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request?.url ?? 'http://localhost')
    const region = searchParams?.get('region') ?? 'all'
    const sector = searchParams?.get('sector') ?? 'all'
    const status = searchParams?.get('status') ?? 'all'
    const yearStr = searchParams?.get('year') ?? ''
    const year = yearStr ? parseInt(yearStr, 10) : null

    const where: any = {}
    if (region && region !== 'all') where.region = region
    if (sector && sector !== 'all') where.sector = sector
    if (status && status !== 'all') where.status = status
    if (year) where.deliveryYear = { lte: year }

    const projects = await prisma.project.findMany({
      where,
      orderBy: { deliveryYear: 'desc' },
    })

    return NextResponse.json({ projects: projects ?? [], count: projects?.length ?? 0 })
  } catch (error: any) {
    console.error('Projects API error:', error)
    return NextResponse.json(
      { error: error?.message ?? 'Failed to fetch projects' },
      { status: 500 }
    )
  }
}
