import { useState } from 'react'
import type { Item, PlaceCategory, PlaceItem } from '../../db/types'
import { PRICE_LABELS, todayISO } from '../../lib/format'
import PhotoGallery from '../PhotoGallery'
import Stars from '../Stars'
import Field, { Segmented } from './Field'
import ListInput from './ListInput'

type Update = (c: Partial<Item>, immediate?: boolean) => void

export default function PlaceFields({ item, update }: { item: PlaceItem; update: Update }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3">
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
        <div className="flex gap-2">
          <input
            type="date"
            value={item.visitedOn ?? ''}
            onChange={(e) => update({ visitedOn: e.target.value || undefined })}
            className="field"
          />
          <button type="button" onClick={() => update({ visitedOn: todayISO() })} className="min-h-11 shrink-0 rounded-xl bg-surface-2 px-3 text-sm">
            Today
          </button>
        </div>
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
    </div>
  )
}

function LocationField({ item, update }: { item: PlaceItem; update: Update }) {
  const [locating, setLocating] = useState(false)
  const { location } = item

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
      <div className="mt-2 flex items-center gap-2 text-sm">
        <button type="button" onClick={useMyLocation} disabled={locating} className="min-h-11 rounded-xl bg-surface-2 px-3">
          {locating ? 'Locating…' : '📍 Use my location'}
        </button>
        {location.lat !== undefined && location.lng !== undefined && (
          <>
            <span className="text-muted">
              {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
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
    </Field>
  )
}
