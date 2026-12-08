/** Shows a 1–5 rating. If onChange is given, the stars are tappable. */
export default function Stars({
  value,
  onChange,
}: {
  value?: number
  onChange?: (v: number | undefined) => void
}) {
  const v = value ?? 0
  if (!onChange) {
    return <span className="text-amber-400">{'★'.repeat(v)}<span className="text-line">{'★'.repeat(5 - v)}</span></span>
  }
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          // tapping the current rating again clears it
          onClick={() => onChange(n === v ? undefined : n)}
          className={`h-11 w-11 text-3xl ${n <= v ? 'text-amber-400' : 'text-line'}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
