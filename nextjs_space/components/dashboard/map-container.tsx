'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import { MapPin, Layers } from 'lucide-react'

interface ProjectMarker {
  id: string
  name: string
  latitude: number
  longitude: number
  status: string
  sector: string
  value: number | null
  region: string
  deliveryYear: number | null
}

const STATUS_COLORS: Record<string, string> = {
  completed: '#22c55e',
  under_construction: '#eab308',
  pipeline: '#3b82f6',
}

const STATUS_LABELS: Record<string, string> = {
  completed: 'Completed',
  under_construction: 'Under Construction',
  pipeline: 'Pipeline',
}

const TILE_URL = ['https:/', '/', 'tile.openstreetmap.org', '/{z}/{x}/{y}.png'].join('')

function MapInner({ projects, selectedYear }: { projects: ProjectMarker[]; selectedYear: number }) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<any>(null)
  const markerLayerRef = useRef<any>(null)
  const [leaflet, setLeaflet] = useState<any>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    let cancelled = false
    import('leaflet').then((mod: any) => {
      if (!cancelled) {
        setLeaflet(mod?.default ?? mod)
      }
    }).catch((err: any) => {
      console.error('Failed to load Leaflet:', err)
    })
    return () => { cancelled = true }
  }, [mounted])

  useEffect(() => {
    if (!leaflet || !mapRef?.current || leafletMapRef?.current) return

    try {
      const mapInstance = leaflet.map(mapRef.current, {
        center: [36.5, -80.5],
        zoom: 6,
        zoomControl: true,
        scrollWheelZoom: true,
      })

      leaflet.tileLayer(TILE_URL, {
        attribution: '\u00a9 OpenStreetMap \u00a9 CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(mapInstance)

      leafletMapRef.current = mapInstance
    } catch (err: any) {
      console.error('Map init error:', err)
    }

    return () => {
      try {
        leafletMapRef?.current?.remove?.()
      } catch (e: any) {
        // ignore
      }
      leafletMapRef.current = null
    }
  }, [leaflet])

  const filteredProjects = useMemo(() => {
    return (projects ?? []).filter((p: ProjectMarker) => {
      if (!p?.deliveryYear) return true
      return (p?.deliveryYear ?? 9999) <= selectedYear
    })
  }, [projects, selectedYear])

  useEffect(() => {
    if (!leaflet || !leafletMapRef?.current) return
    const map = leafletMapRef.current

    // Remove old marker layer
    if (markerLayerRef?.current) {
      try { map?.removeLayer?.(markerLayerRef.current) } catch (e: any) { /* ignore */ }
    }

    // Create new layer group
    const layerGroup = leaflet.layerGroup()

    ;(filteredProjects ?? []).forEach((p: ProjectMarker) => {
      if (!p?.latitude || !p?.longitude) return
      const color = STATUS_COLORS?.[p?.status ?? ''] ?? '#6b7280'

      const icon = leaflet.divIcon({
        html: '<div style="width:12px;height:12px;border-radius:50%;background:' + color + ';border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>',
        className: '',
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      })

      const popupContent = [
        '<div style="font-family:system-ui;font-size:12px;min-width:160px;">',
        '<strong>' + (p?.name ?? 'Unknown') + '</strong><br/>',
        '<span style="color:#666;">' + (STATUS_LABELS?.[p?.status ?? ''] ?? '') + '</span><br/>',
        'Sector: ' + ((p?.sector ?? '').replace('_', ' ')) + '<br/>',
        (p?.value ? 'Value: $' + p.value + 'M<br/>' : ''),
        'Region: ' + ((p?.region ?? '') === 'atlanta' ? 'Atlanta' : 'Washington DC') + '<br/>',
        (p?.deliveryYear ? 'Delivery: ' + p.deliveryYear : ''),
        '</div>',
      ].join('')

      leaflet.marker([p.latitude, p.longitude], { icon })
        .bindPopup(popupContent, { maxWidth: 250 })
        .addTo(layerGroup)
    })

    layerGroup.addTo(map)
    markerLayerRef.current = layerGroup
  }, [leaflet, filteredProjects])

  if (!mounted) {
    return (
      <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <MapPin className="w-4 h-4 animate-pulse" /> Loading map...
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full rounded-lg" style={{ zIndex: 1 }} />
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 text-xs" style={{ boxShadow: 'var(--shadow-md)', zIndex: 1000 }}>
        <div className="flex items-center gap-1 mb-2 font-semibold text-foreground">
          <Layers className="w-3 h-3" /> Legend
        </div>
        {Object.entries(STATUS_COLORS).map(([status, color]: [string, string]) => (
          <div key={status} className="flex items-center gap-2 py-0.5">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="text-muted-foreground">{STATUS_LABELS?.[status] ?? status}</span>
          </div>
        ))}
      </div>
      {/* Project count */}
      <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs" style={{ boxShadow: 'var(--shadow-md)', zIndex: 1000 }}>
        <span className="font-mono font-bold text-foreground">{filteredProjects?.length ?? 0}</span>
        <span className="text-muted-foreground ml-1">projects visible</span>
      </div>
    </div>
  )
}

export function CREMap(props: { projects: ProjectMarker[]; selectedYear: number }) {
  return <MapInner {...(props ?? {})} projects={props?.projects ?? []} selectedYear={props?.selectedYear ?? 2026} />
}
