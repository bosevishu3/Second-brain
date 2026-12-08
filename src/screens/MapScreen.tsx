import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useNavigate } from 'react-router-dom'
import L from 'leaflet'
import { db } from '../db/db'
import type { PlaceItem } from '../db/types'
import { PRICE_LABELS } from '../lib/format'
import LeafletMap, { emojiIcon, escapeHtml } from '../components/map/LeafletMap'

export const CATEGORY_EMOJI: Record<PlaceItem['category'], string> = { food: '🍽️', cafe: '☕', travel: '✈️', other: '📍' }

/** All Places that have a location, as pins on a map. Tap a pin, then its name to open it. */
export default function MapScreen() {
  const navigate = useNavigate()
  const [map, setMap] = useState<L.Map>()
  const places = useLiveQuery(async () => {
    const all = (await db.items.where('type').equals('place').toArray()) as PlaceItem[]
    return all.filter((p) => !p.archived)
  }, [])
  const located = places?.filter((p) => p.location.lat !== undefined && p.location.lng !== undefined) ?? []
  const missing = (places?.length ?? 0) - located.length

  useEffect(() => {
    if (!map || !places) return
    const layer = L.layerGroup().addTo(map)
    for (const p of located) {
      const stars = p.rating ? '★'.repeat(p.rating) : ''
      const price = p.priceLevel ? PRICE_LABELS[p.priceLevel - 1] : ''
      L.marker([p.location.lat!, p.location.lng!], { icon: emojiIcon(CATEGORY_EMOJI[p.category]) })
        .bindPopup(
          `<a href="#/item/${p.id}" style="font-weight:600;font-size:15px">${escapeHtml(p.title || 'Untitled')} ›</a>
           <div style="color:#f5b301">${stars}</div>
           <div>${escapeHtml([p.location.name, price].filter(Boolean).join(' · '))}</div>`,
        )
        .addTo(layer)
    }
    // Zoom so every pin fits on screen.
    if (located.length === 1) map.setView([located[0].location.lat!, located[0].location.lng!], 14)
    else if (located.length > 1) map.fitBounds(L.latLngBounds(located.map((p) => [p.location.lat!, p.location.lng!])), { padding: [40, 40] })
    return () => {
      layer.remove()
    }
    // (re-draws the pins whenever your places change)
  }, [map, places])

  return (
    // The map fills the screen above the bottom tabs.
    <div className="fixed inset-x-0 top-0 bottom-[calc(4rem+env(safe-area-inset-bottom))]">
      <LeafletMap onReady={setMap} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex items-start justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="pointer-events-auto h-11 w-11 rounded-full bg-surface text-xl shadow-lg"
        >
          ←
        </button>
        <div className="pointer-events-auto rounded-2xl bg-surface/95 px-3 py-2 text-right text-sm shadow-lg">
          <p className="font-semibold">
            🗺️ {located.length} place{located.length === 1 ? '' : 's'}
          </p>
          {missing > 0 && (
            <Link to="/library?type=place" className="text-xs text-muted underline">
              {missing} without a location
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
