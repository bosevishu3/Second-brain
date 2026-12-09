import { useRef, useState } from 'react'
import { db } from '../db/db'
import { removePhoto } from '../db/items'
import { compressImage } from '../lib/compressImage'
import { newId } from '../lib/id'
import { usePhotoUrl } from '../lib/usePhotoUrl'
import PhotoThumb from './PhotoThumb'

/** Photo strip for a Place: add from camera/gallery (compressed first), tap to view or remove. */
export default function PhotoGallery({
  itemId,
  photos,
  onChange,
}: {
  itemId: string
  photos: string[]
  onChange: (photos: string[]) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(0)
  const [viewing, setViewing] = useState<string>()

  async function addFiles(files: FileList | null) {
    if (!files?.length) return
    const added: string[] = []
    setBusy(files.length)
    for (const file of Array.from(files)) {
      try {
        const { blob, width, height } = await compressImage(file)
        const id = newId()
        await db.photos.add({ id, itemId, blob, width, height, createdAt: Date.now() })
        added.push(id)
      } catch (e) {
        alert(`Couldn't add ${file.name}: ${(e as Error).message}`)
      }
      setBusy((b) => b - 1)
    }
    if (added.length) onChange([...photos, ...added])
  }

  async function remove(id: string) {
    if (!confirm('Remove this photo?')) return
    setViewing(undefined)
    onChange(photos.filter((p) => p !== id))
    await removePhoto(id)
  }

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {photos.map((id) => (
          <button key={id} onClick={() => setViewing(id)} className="shrink-0" aria-label="View photo">
            <PhotoThumb id={id} className="h-24 w-24 rounded-xl" />
          </button>
        ))}
        <button
          onClick={() => input.current?.click()}
          disabled={busy > 0}
          className="grid h-24 w-24 shrink-0 place-items-center rounded-xl border-2 border-dashed border-line text-sm text-muted"
        >
          {busy > 0 ? `Adding ${busy}…` : '📷 Add'}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          void addFiles(e.target.files)
          e.target.value = '' // allow picking the same file again
        }}
      />
      {viewing && <PhotoViewer id={viewing} onClose={() => setViewing(undefined)} onDelete={() => remove(viewing)} />}
    </div>
  )
}

function PhotoViewer({ id, onClose, onDelete }: { id: string; onClose: () => void; onDelete: () => void }) {
  const url = usePhotoUrl(id)
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-black" onClick={onClose}>
      <div className="flex justify-between p-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <button onClick={onClose} className="min-h-11 px-4 text-white">
          ✕ Close
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete()
          }}
          className="min-h-11 px-4 text-red-400"
        >
          🗑️ Remove
        </button>
      </div>
      <div className="grid flex-1 place-items-center overflow-hidden">
        {url && <img src={url} alt="" className="max-h-full max-w-full object-contain" />}
      </div>
    </div>
  )
}
