import { useRef, useState } from 'react'
import L from 'leaflet'
import LeafletMap, { emojiIcon } from './LeafletMap'

type Spot = { lat: number; lng: number }

/** Full-screen map: tap anywhere to drop the pin, then "Use this spot". */
export default function MapPicker({
  initial,
  onPick,
  onClose,
}: {
  initial?: Spot
  onPick: (spot: Spot) => void
  onClose: () => void
}) {
  const [spot, setSpot] = useState<Spot | undefined>(initial)
  const mapRef = useRef<L.Map>(null)
  const pin = useRef<L.Marker>(null)

  function place(s: Spot) {
    setSpot(s)
    if (!mapRef.current) return
    if (pin.current) pin.current.setLatLng(s)
    else pin.current = L.marker(s, { icon: emojiIcon('📍', true) }).addTo(mapRef.current)
  }

  function ready(map: L.Map) {
    mapRef.current = map
    if (initial) {
      map.setView(initial, 15)
      place(initial)
    }
    map.on('click', (e: L.LeafletMouseEvent) => place({ lat: e.latlng.lat, lng: e.latlng.lng }))
  }

  function goToMe() {
    navigator.geolocation?.getCurrentPosition(
      (pos) => mapRef.current?.setView([pos.coords.latitude, pos.coords.longitude], 16),
      (err) => alert(`Couldn't get location: ${err.message}`),
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">
      <div className="relative flex-1">
        <LeafletMap onReady={ready} className="absolute inset-0" />
        <p className="pointer-events-none absolute inset-x-0 top-0 z-[500] m-3 mt-[max(0.75rem,env(safe-area-inset-top))] rounded-xl bg-surface/95 p-2 text-center text-sm shadow-lg">
          Tap the map to place the pin
        </p>
        <button onClick={goToMe} className="absolute right-3 bottom-3 z-[500] min-h-11 rounded-xl bg-surface px-3 text-sm shadow-lg">
          📍 Go to me
        </button>
      </div>
      <div className="flex gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button onClick={onClose} className="min-h-12 flex-1 rounded-xl bg-surface-2">
          Cancel
        </button>
        <button
          onClick={() => spot && onPick(spot)}
          disabled={!spot}
          className="min-h-12 flex-1 rounded-xl bg-accent font-semibold text-accent-fg disabled:opacity-40"
        >
          Use this spot
        </button>
      </div>
    </div>
  )
}
