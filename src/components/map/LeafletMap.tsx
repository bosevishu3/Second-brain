import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Default view when there's nothing to show: India.
export const DEFAULT_CENTER: L.LatLngTuple = [21.5, 78.9]
export const DEFAULT_ZOOM = 4

/**
 * A Leaflet map with OpenStreetMap tiles. `onReady` gets the map object once,
 * so the parent can add markers, listen for taps, etc.
 */
export default function LeafletMap({ onReady, className = '' }: { onReady: (map: L.Map) => void; className?: string }) {
  const el = useRef<HTMLDivElement>(null)
  const ready = useRef(onReady)
  ready.current = onReady

  useEffect(() => {
    const map = L.map(el.current!, { zoomControl: false, attributionControl: true }).setView(DEFAULT_CENTER, DEFAULT_ZOOM)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      // OpenStreetMap's rules ask every map to credit them like this
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)
    L.control.zoom({ position: 'bottomleft' }).addTo(map)
    ready.current(map)
    return () => {
      map.remove()
    }
  }, [])

  return <div ref={el} className={`z-0 ${className}`} />
}

/** A round pin with an emoji inside (Leaflet's default pin images don't work well with our bundler). */
export function emojiIcon(emoji: string, highlight = false) {
  return L.divIcon({
    className: '',
    html: `<div style="width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:18px;
      background:${highlight ? '#8b7cf6' : '#151b26'};border:2px solid #8b7cf6;box-shadow:0 2px 6px #0008">${emoji}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  })
}

/** Makes text safe to put inside map popups (which are HTML). */
export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}
