import { usePhotoUrl } from '../lib/usePhotoUrl'

export default function PhotoThumb({ id, className = '' }: { id: string; className?: string }) {
  const url = usePhotoUrl(id)
  return (
    <div className={`overflow-hidden bg-surface-2 ${className}`}>
      {url && <img src={url} alt="" className="h-full w-full object-cover" />}
    </div>
  )
}
