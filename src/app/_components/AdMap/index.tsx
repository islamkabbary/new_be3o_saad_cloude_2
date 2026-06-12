'use client'

/**
 * Ad map using Leaflet + OpenStreetMap. Lazy-loads on the client only.
 *
 * Backend endpoint `/ads/map` returns a GeoJSON FeatureCollection of
 * either single ads (count=1, ad_id set) or clusters (count>1, no ad_id).
 */
import dynamic from 'next/dynamic'

const Inner = dynamic(() => import('./Inner'), { ssr: false, loading: () => (
  <div className="w-full h-[500px] grid place-items-center bg-gray-100 dark:bg-gray-800 rounded-xl">
    <span className="text-muted text-sm">...</span>
  </div>
) })

export default function AdMap(props: { categoryId?: number }) {
  return <Inner {...props} />
}
