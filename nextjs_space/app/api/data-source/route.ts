export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    const setting = await prisma.appSetting.findUnique({
      where: { key: 'dataSourceMode' },
    })
    return NextResponse.json({ mode: setting?.value ?? 'csv' })
  } catch (error: any) {
    console.error('Data source GET error:', error)
    return NextResponse.json({ mode: 'csv' })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request?.json()
    const mode = body?.mode ?? 'csv'

    await prisma.appSetting.upsert({
      where: { key: 'dataSourceMode' },
      update: { value: mode },
      create: { id: 'data-source-mode', key: 'dataSourceMode', value: mode },
    })

    return NextResponse.json({ mode, message: `Data source set to ${mode}` })
  } catch (error: any) {
    console.error('Data source POST error:', error)
    return NextResponse.json(
      { error: error?.message ?? 'Failed to update data source' },
      { status: 500 }
    )
  }
}
