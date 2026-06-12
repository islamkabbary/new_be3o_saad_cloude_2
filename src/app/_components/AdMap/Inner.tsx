'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import Link from 'next/link'
import { adsService } from '@/services/ads.service'

// Fix Leaflet default marker icons (Next.js bundling breaks the relative paths).
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})
L.Marker.prototype.options.icon = DefaultIcon

function clusterIcon(count: number) {
  return L.divIcon({
    html: `<div style="background:#2563eb;color:white;border-radius:9999px;width:36px;height:36px;line-height:36px;text-align:center;font-weight:600;border:3px solid white;box-shadow:0 0 0 1px rgba(0,0,0,0.1)">${count > 99 ? '99+' : count}</div>`,
    className: '',
    iconSize: [36, 36],
  })
}

interface Feature {
  type: 'Feature'
  geometry: { type: 'Point'; coordinates: [number, number] }
  properties: { count: number; ad_id?: number }
}

function FetchOnMove({ categoryId, onData }: { categoryId?: number; onData: (features: Feature[]) => void }) {
  const map = useMap()

  const fetchNow = useCallback(async () => {
    const b = map.getBounds()
    const bbox = `${b.getWest()},${b.getSouth()},${b.getEast()},${b.getNorth()}`
    const zoom = map.getZoom()
    try {
      const data = await adsService.getMap({ bbox, zoom, category_id: categoryId })
      onData((data?.features as unknown as Feature[]) ?? [])
    } catch {
      // swallow — keep last features
    }
  }, [map, categoryId, onData])

  useEffect(() => {
    fetchNow()
  }, [fetchNow])

  useMapEvents({
    moveend: fetchNow,
    zoomend: fetchNow,
  })

  return null
}

export default function AdMapInner({ categoryId }: { categoryId?: number }) {
  const [features, setFeatures] = useState<Feature[]>([])

  const center = useMemo<[number, number]>(() => [30.0444, 31.2357], []) // Cairo

  return (
    <div className="w-full h-[500px] rounded-xl overflow-hidden ring-1 ring-gray-200 dark:ring-gray-700">
      <MapContainer center={center} zoom={6} className="w-full h-full">
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FetchOnMove categoryId={categoryId} onData={setFeatures} />
        {features.map((f, i) => {
          const [lng, lat] = f.geometry.coordinates
          const isCluster = f.properties.count > 1
          return isCluster ? (
            <Marker key={`c-${i}-${lat}-${lng}`} position={[lat, lng]} icon={clusterIcon(f.properties.count)} />
          ) : (
            <Marker key={`a-${i}-${lat}-${lng}`} position={[lat, lng]}>
              <Popup>
                <p className="text-sm font-medium">#{f.properties.ad_id}</p>
                {f.properties.ad_id !== undefined && (
                  <Link href={`/Details/${f.properties.ad_id}`} className="text-blue-600 text-sm">
                    Open →
                  </Link>
                )}
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
