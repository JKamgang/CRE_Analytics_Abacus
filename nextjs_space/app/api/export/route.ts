export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import * as XLSX from 'xlsx'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request?.url ?? 'http://localhost')
    const format = searchParams?.get('format') ?? 'csv'
    const region = searchParams?.get('region') ?? 'all'
    const dataset = searchParams?.get('dataset') ?? 'projects'

    const where: any = {}
    if (region && region !== 'all') where.region = region

    if (dataset === 'cremi') {
      const data = await prisma.cremiIndex.findMany({ where, orderBy: { date: 'asc' } })
      const rows = (data ?? []).map((d: any) => ({
        Region: d?.region ?? '',
        Date: d?.date ? new Date(d.date).toISOString().slice(0, 10) : '',
        Value: d?.value ?? 0,
        Delta: d?.delta ?? 0,
      }))

      if (format === 'xlsx') {
        const wb = XLSX.utils.book_new()
        const ws = XLSX.utils.json_to_sheet(rows)
        XLSX.utils.book_append_sheet(wb, ws, 'CREMI Index')
        const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
        return new NextResponse(buf, {
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': 'attachment; filename=cremi-index.xlsx',
          },
        })
      }

      const ws = XLSX.utils.json_to_sheet(rows)
      const csv = XLSX.utils.sheet_to_csv(ws)
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename=cremi-index.csv',
        },
      })
    }

    // Projects export
    const projects = await prisma.project.findMany({ where, orderBy: { deliveryYear: 'desc' } })
    const rows = (projects ?? []).map((p: any) => ({
      Name: p?.name ?? '',
      Region: p?.region ?? '',
      Sector: p?.sector ?? '',
      Status: p?.status ?? '',
      'Value ($M)': p?.value ?? 0,
      Units: p?.units ?? '',
      'Sq Ft': p?.sqft ?? '',
      'Delivery Year': p?.deliveryYear ?? '',
      Address: p?.address ?? '',
      Developer: p?.developer ?? '',
      Latitude: p?.latitude ?? '',
      Longitude: p?.longitude ?? '',
    }))

    if (format === 'xlsx') {
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.json_to_sheet(rows)
      XLSX.utils.book_append_sheet(wb, ws, 'Projects')
      const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
      return new NextResponse(buf, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename=cre-projects-${region}.xlsx`,
        },
      })
    }

    const ws = XLSX.utils.json_to_sheet(rows)
    const csv = XLSX.utils.sheet_to_csv(ws)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=cre-projects-${region}.csv`,
      },
    })
  } catch (error: any) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: error?.message ?? 'Export failed' },
      { status: 500 }
    )
  }
}
