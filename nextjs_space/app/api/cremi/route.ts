export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request?.url ?? 'http://localhost')
    const region = searchParams?.get('region') ?? 'all'

    const where: any = {}
    if (region && region !== 'all') where.region = region

    const data = await prisma.cremiIndex.findMany({
      where,
      orderBy: { date: 'asc' },
    })

    return NextResponse.json({ data: data ?? [] })
  } catch (error: any) {
    console.error('CREMI API error:', error)
    return NextResponse.json(
      { error: error?.message ?? 'Failed to fetch CREMI data' },
      { status: 500 }
    )
  }
}
