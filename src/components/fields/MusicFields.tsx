import type { Item, MusicItem } from '../../db/types'
import { STATUS_OPTIONS } from '../../db/meta'
import Stars from '../Stars'
import Field, { Card, Segmented } from './Field'

export default function MusicFields({ item, update }: { item: MusicItem; update: (c: Partial<Item>) => void }) {
  return (
    <Card>
      <Field label="Artist">
        <input value={item.artist} onChange={(e) => update({ artist: e.target.value })} className="field" />
      </Field>
      <Field label="Kind" group>
        <Segmented<MusicItem['kind']>
          value={item.kind}
          onChange={(kind) => update({ kind: kind ?? 'song' })}
          options={[
            { value: 'song', label: 'Song' },
            { value: 'album', label: 'Album' },
            { value: 'artist', label: 'Artist' },
          ]}
        />
      </Field>
      <Field label="Status" group>
        <Segmented
          value={item.status}
          onChange={(status) => update({ status: (status ?? 'to-listen') as MusicItem['status'] })}
          options={STATUS_OPTIONS.music!}
        />
      </Field>
      <div>
        <span className="mb-1 block text-sm text-muted">Rating</span>
        <Stars value={item.rating} onChange={(rating) => update({ rating })} />
      </div>
      <Field label="Mood">
        <input
          value={item.mood ?? ''}
          onChange={(e) => update({ mood: e.target.value || undefined })}
          placeholder="Chill, rainy day, workout…"
          className="field"
        />
      </Field>
      <Field label="Recommended by">
        <input
          value={item.recommendedBy ?? ''}
          onChange={(e) => update({ recommendedBy: e.target.value || undefined })}
          placeholder="Optional"
          className="field"
        />
      </Field>
      <Field label="Link" group>
        <div className="flex gap-2">
          <input
            type="url"
            inputMode="url"
            value={item.link ?? ''}
            onChange={(e) => update({ link: e.target.value || undefined })}
            placeholder="Spotify / YouTube link"
            className="field"
          />
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="grid min-h-11 shrink-0 place-items-center rounded-xl bg-surface-2 px-3 text-sm"
            >
              Open ↗
            </a>
          )}
        </div>
      </Field>
    </Card>
  )
}
