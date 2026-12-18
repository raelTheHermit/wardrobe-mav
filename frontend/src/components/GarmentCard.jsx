import { mediaUrl } from '../utils/api.js'
import { useResolvedImageSource } from '../utils/imageCache.js'
import { garmentFit } from '../engine/fitEstimate.js'

const FIT_WORDS = { good: 'Good fit', 'a bit big': 'A little roomy', 'far too big': 'Very roomy', 'a bit small': 'A little snug', 'far too small': 'Too small' }

export function fitNote(garment, profile) {
  try {
    const f = garmentFit(garment, profile)
    return (f && FIT_WORDS[f.verdict]) || null
  } catch {
    return null
  }
}

// Tap the tile to mark a piece in the wash (unavailable) or bring it back. Edit and Delete sit underneath.
export default function GarmentCard({ garment, profile, onEdit, onToggleAvailability, onDelete }) {
  const available = (garment.status || 'available') === 'available'
  const imageSrc = useResolvedImageSource(garment.image_path ? mediaUrl(garment.image_path) : null)
  const swatch = garment.hex && garment.hex !== '#d9d9d9' ? garment.hex : '#e8e2dc'
  const note = fitNote(garment, profile)

  return (
    <div className={`flex flex-col overflow-hidden rounded-2xl border border-[#e8e2dc] bg-white transition-opacity ${available ? '' : 'opacity-60'}`}>
      <button
        type="button"
        aria-pressed={available}
        aria-label={`${garment.name}. ${available ? 'Available. Tap to mark in the wash' : 'In the wash. Tap to bring back'}`}
        onClick={() => onToggleAvailability?.(garment.id, !available)}
        className="flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        {imageSrc ? (
          <img src={imageSrc} alt="" loading="lazy" className="h-[108px] w-full bg-[#f0ece7] object-cover" />
        ) : (
          <div aria-hidden="true" className="h-[108px] w-full" style={{ background: swatch }} />
        )}
        <div className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
          <strong className="line-clamp-2 text-sm font-semibold leading-snug text-ink">{garment.name}</strong>
          <small className="mt-0.5 text-xs text-slate-600">{garment.size ? `Size ${garment.size}` : 'No size yet'}{note ? ` · ${note}` : ''}</small>
          <small className={`mt-2 text-xs font-semibold ${available ? 'text-accent' : 'text-slate-500'}`}>{available ? 'Available' : 'In the wash'}</small>
        </div>
      </button>
      <div className="flex border-t border-[#f0ece7] text-xs font-medium text-slate-600">
        <button type="button" className="min-h-11 flex-1" onClick={() => onEdit?.(garment)}>Edit</button>
        <button
          type="button"
          className="min-h-11 flex-1 border-l border-[#f0ece7] text-rose-700"
          onClick={() => { if (window.confirm(`Delete ${garment.name}? This cannot be undone.`)) onDelete?.(garment.id) }}
        >
          Delete
        </button>
      </div>
    </div>
  )
}
