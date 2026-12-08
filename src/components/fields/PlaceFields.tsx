import { lazy, Suspense, useState } from 'react'
import type { Item, PlaceCategory, PlaceItem } from '../../db/types'
import { PRICE_LABELS } from '../../lib/format'
import PhotoGallery from '../PhotoGallery'
import Stars from '../Stars'
import Field, { Card, DateInput, Segmented } from './Field'
import ListInput from './ListInput'

// Loaded only when you open it (the map code is big).
const MapPicker = lazy(() => import('../map/MapPicker'))

type Update = (c: Partial<Item>, immediate?: boolean) => void

export default function PlaceFields({ item, update }: { item: PlaceItem; update: Update }) {
  return (
    <Card>
      <PhotoGallery itemId={item.id} photos={item.photos} onChange={(photos) => update({ photos }, true)} />

      <Field label="Category" group>
        <Segmented<PlaceCategory>
          value={item.category}
          onChange={(v) => update({ category: v ?? 'other' })}
          options={[
            { value: 'food', label: '🍽️ Food' },
            { value: 'cafe', label: '☕ Cafe' },
            { value: 'travel', label: '✈️ Travel' },
            { value: 'other', label: 'Other' },
          ]}
        />
      </Field>

      <LocationField item={item} update={update} />

      <Field label="Visited on" group>
        <DateInput value={item.visitedOn} onChange={(visitedOn) => update({ visitedOn })} />
      </Field>

      <div>
        <span className="mb-1 block text-sm text-muted">Rating</span>
        <Stars value={item.rating} onChange={(rating) => update({ rating })} />
      </div>

      <Field label="Price" group>
        <Segmented<number>
          value={item.priceLevel}
          onChange={(priceLevel) => update({ priceLevel })}
          options={PRICE_LABELS.map((label, i) => ({ value: i + 1, label }))}
        />
      </Field>

      <ListInput label="Dishes" placeholder="Add a dish…" values={item.dishes} onChange={(dishes) => update({ dishes })} />

      <Field label="Taste notes">
        <textarea
          value={item.tasteNotes}
          onChange={(e) => update({ tasteNotes: e.target.value })}
          placeholder="Spicy, smoky, the chutney was amazing…"
          className="field min-h-24 [field-sizing:content]"
        />
      </Field>

      <Field label="Would go back?" group>
        <Segmented<'yes' | 'no'>
          value={item.wouldReturn === undefined ? undefined : item.wouldReturn ? 'yes' : 'no'}
          onChange={(v) => update({ wouldReturn: v === undefined ? undefined : v === 'yes' })}
          options={[
            { value: 'yes', label: '👍 Yes' },
            { value: 'no', label: '👎 No' },
          ]}
        />
      </Field>

      <Field label="With whom">
        <input
          value={item.withWhom ?? ''}
          onChange={(e) => update({ withWhom: e.target.value || undefined })}
          placeholder="Optional"
          className="field"
        />
      </Field>
    </Card>
  )
}

function LocationField({ item, update }: { item: PlaceItem; update: Update }) {
  const [locating, setLocating] = useState(false)
  const [picking, setPicking] = useState(false)
  const { location } = item
  const hasSpot = location.lat !== undefined && location.lng !== undefined

  function useMyLocation() {
    if (!navigator.geolocation) return alert('Location is not available on this device.')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        update({ location: { ...location, lat: pos.coords.latitude, lng: pos.coords.longitude } })
      },
      (err) => {
        setLocating(false)
        alert(`Couldn't get location: ${err.message}`)
      },
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  return (
    <Field label="Location" group>
      <input
        value={location.name}
        onChange={(e) => update({ location: { ...location, name: e.target.value } })}
        placeholder="Area, city"
        className="field"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        <button type="button" onClick={useMyLocation} disabled={locating} className="min-h-11 rounded-xl bg-surface-2 px-3">
          {locating ? 'Locating…' : '📍 Here'}
        </button>
        <button type="button" onClick={() => setPicking(true)} className="min-h-11 rounded-xl bg-surface-2 px-3">
          🗺️ Pick on map
        </button>
        {hasSpot && (
          <>
            <span className="text-muted">
              {location.lat!.toFixed(4)}, {location.lng!.toFixed(4)}
            </span>
            <button
              type="button"
              aria-label="Clear coordinates"
              onClick={() => update({ location: { name: location.name } })}
              className="h-11 w-11 text-muted"
            >
              ✕
            </button>
          </>
        )}
      </div>
      {picking && (
        <Suspense fallback={null}>
          <MapPicker
            initial={hasSpot ? { lat: location.lat!, lng: location.lng! } : undefined}
            onClose={() => setPicking(false)}
            onPick={(spot) => {
              update({ location: { ...location, ...spot } })
              setPicking(false)
            }}
          />
        </Suspense>
      )}
    </Field>
  )
}
