import { useState } from 'react'
import { explainSections, pieceNotes } from '../engine/detail.js'
import { mediaUrl } from '../utils/api.js'
import { useResolvedImageSource } from '../utils/imageCache.js'

const TONES = {
  good: 'bg-emerald-50 text-emerald-800',
  warn: 'bg-amber-50 text-amber-900',
  bad: 'bg-rose-50 text-rose-800',
  neutral: 'bg-slate-100 text-slate-600',
}

function Thumb({ piece }) {
  const src = useResolvedImageSource(piece.image_path ? mediaUrl(piece.image_path) : null)
  return src
    ? <img src={src} alt="" className="h-[72px] w-[72px] shrink-0 rounded-xl border border-[#e8e2dc] object-cover" />
    : <div aria-hidden="true" className="h-[72px] w-[72px] shrink-0 rounded-xl border border-[#e8e2dc]" style={{ background: piece.hex && piece.hex !== '#d9d9d9' ? piece.hex : '#e8e2dc' }} />
}

export default function OutfitDetail({ entry, occasion, styleLabel, profile, onBack, onTap, onWear }) {
  const [tapped, setTapped] = useState(0)
  if (!entry) {
    return (
      <section className="space-y-4">
        <button type="button" onClick={onBack} className="min-h-11 text-sm font-semibold text-accent">Back to Today</button>
        <p className="text-sm text-slate-600">That outfit is no longer in your picks. Go back to see what is new.</p>
      </section>
    )
  }
  const pieces = pieceNotes(entry)
  const sections = explainSections(entry, { occasion, styleLabel, nudge: entry.nudge || 0, profile })
  const title = entry.outfit.map((i) => i.name).slice(0, 2).join(', ')
  const tap = (direction) => { setTapped(direction); onTap?.(entry, direction) }

  return (
    <section className="space-y-5">
      <div>
        <button type="button" onClick={onBack} className="min-h-11 text-sm font-semibold text-accent">Back to Today</button>
        <h2 className="mt-0.5 text-2xl font-semibold tracking-[-0.04em] text-ink sm:text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{occasion?.label || 'Everyday'} · {styleLabel || 'Any style'}</p>
      </div>

      {entry.fitWarning ? <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Most of what you own runs very big or small on you, so this is the best of it.</p> : null}

      <ul className="space-y-2.5">
        {pieces.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-[#e8e2dc] bg-white p-3">
            <Thumb piece={p} />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-ink">{p.name}</p>
              <p className="mt-0.5 text-[13px] leading-snug text-slate-600">{p.note}</p>
              <span className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONES[p.tone]}`}>{p.tag}</span>
            </div>
          </li>
        ))}
      </ul>

      <div>
        <h3 className="mb-2 text-lg font-semibold tracking-tight text-ink">Why this works</h3>
        <ul className="space-y-2.5">
          {sections.map((s) => (
            <li key={s.head} className="rounded-2xl border border-[#e8e2dc] bg-white p-3 text-sm leading-snug text-ink">
              <strong className={`mb-0.5 block text-[13px] ${s.head === 'Watch out' ? 'text-amber-800' : 'text-accent'}`}>{s.head}</strong>
              {s.body}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-[#e8e2dc] bg-white p-4">
        <h3 className="text-[15px] font-semibold text-ink">Tune the picks</h3>
        <p className="mb-3 mt-1 text-[13px] leading-snug text-slate-600">Each tap nudges future suggestions. It never changes your wardrobe.</p>
        <div className="flex gap-2">
          <button type="button" aria-pressed={tapped === 1} onClick={() => tap(1)} className={`min-h-12 flex-1 rounded-xl border text-sm font-medium ${tapped === 1 ? 'border-accent bg-accent/10 text-accent' : 'border-[#d8d1c6] bg-white text-ink'}`}>More like this</button>
          <button type="button" aria-pressed={tapped === -1} onClick={() => tap(-1)} className={`min-h-12 flex-1 rounded-xl border text-sm font-medium ${tapped === -1 ? 'border-accent bg-accent/10 text-accent' : 'border-[#d8d1c6] bg-white text-ink'}`}>Less like this</button>
        </div>
      </div>

      <button type="button" onClick={() => onWear?.(entry)} className="min-h-[52px] w-full rounded-2xl bg-accent text-base font-semibold text-white">Wear this today</button>
    </section>
  )
}
