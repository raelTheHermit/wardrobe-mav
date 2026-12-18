import { useState } from 'react'
import { OCCASIONS } from '../engine/picker.js'
import { aestheticOptions, aestheticGroups } from '../data/aesthetics.js'
import { mediaUrl } from '../utils/api.js'
import { useResolvedImageSource } from '../utils/imageCache.js'

function Tile({ item, className = '' }) {
  const src = useResolvedImageSource(item.image_path ? mediaUrl(item.image_path) : null)
  const swatch = item.hex || item.color || '#dfeaf6'
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[#e8e2dc] ${className}`} title={item.name} style={item.image_path ? undefined : { background: swatch }}>
      {item.image_path ? <img src={src} alt={item.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : null}
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-6 text-[11px] font-medium leading-tight text-white">{item.name}</span>
    </div>
  )
}

function Pick({ entry, onSave, onTap, tapped, onOpen }) {
  const [top, ...rest] = entry.outfit
  return (
    <section className="rounded-[24px] border border-[#e8e2dc] bg-white p-4 shadow-[0_8px_28px_rgba(42,31,35,0.05)]">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">Best pick</span>
        <span className="text-xs text-slate-500">{entry.outfit.length} pieces</span>
      </div>
      <div className="flex h-40 gap-2">
        <Tile item={top} className="flex-[1.3]" />
        <div className="flex flex-1 flex-col gap-2">
          {rest.map((item, i) => <Tile key={item.id} item={item} className={i === 0 ? 'flex-[1.4]' : 'flex-1'} />)}
        </div>
      </div>
      {entry.fitWarning ? <p role="status" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Most of what you own runs very big or small on you, so this is the best of it. Check your sizes, or add pieces closer to your usual size.</p> : null}
      <ul className="mt-3 space-y-2">
        {entry.reasons.map((reason) => <li key={reason} className="flex gap-2.5 text-sm leading-snug text-ink"><span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{reason}</li>)}
      </ul>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={onSave} className="min-h-12 flex-1 rounded-xl bg-accent text-[15px] font-semibold text-white">Wear this</button>
        {onOpen ? <button type="button" onClick={() => onOpen(entry)} className="min-h-12 rounded-xl border border-[#d8d1c6] px-3 text-sm font-medium text-ink">Why?</button> : null}
        <button type="button" onClick={() => onTap(entry, 1)} aria-pressed={tapped === 1} className={`min-h-12 rounded-xl border px-3 text-sm font-medium ${tapped === 1 ? 'border-accent bg-accent/10 text-accent' : 'border-[#d8d1c6] bg-white text-ink'}`}>More like this</button>
        <button type="button" onClick={() => onTap(entry, -1)} aria-pressed={tapped === -1} className={`min-h-12 rounded-xl border px-3 text-sm font-medium ${tapped === -1 ? 'border-accent bg-accent/10 text-accent' : 'border-[#d8d1c6] bg-white text-ink'}`}>Less</button>
      </div>
    </section>
  )
}

function Alternate({ entry, onTap, onSave, onOpen }) {
  return (
    <article className="flex items-center gap-3 rounded-2xl border border-[#e8e2dc] bg-white p-3">
      <div className="grid h-[84px] w-[104px] shrink-0 grid-cols-2 gap-1">
        {entry.outfit.slice(0, 3).map((item, i) => <Tile key={item.id} item={item} className={i === 0 ? 'row-span-2' : ''} />)}
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-semibold text-ink">{entry.outfit.map((i) => i.name).join(', ')}</p>
        <p className="mt-1 text-[13px] leading-snug text-slate-600">{entry.reasons[0]}</p>
        <div className="mt-1 flex gap-1">
          <button type="button" onClick={onSave} className="min-h-10 px-2 text-xs font-semibold text-accent">Wear this</button>
          {onOpen ? <button type="button" onClick={() => onOpen(entry)} className="min-h-10 px-2 text-xs font-medium text-slate-600">Why?</button> : null}
          <button type="button" onClick={() => onTap(entry, 1)} className="min-h-10 px-2 text-xs font-medium text-slate-600">More like this</button>
          <button type="button" onClick={() => onTap(entry, -1)} className="min-h-10 px-2 text-xs font-medium text-slate-600">Less</button>
        </div>
      </div>
    </article>
  )
}

export default function Today({ picks, occasion, onOccasionChange, style, onStyleChange, onTap, onSaveOutfit, onOpenOutfit, unavailableCount = 0, onResetTaps }) {
  const [lensOpen, setLensOpen] = useState(false)
  const [lastTap, setLastTap] = useState({})
  const styleLabel = aestheticOptions.find((o) => o.id === style)?.label || 'Any style'
  const tap = (entry, direction) => { setLastTap({ id: entry.id, direction }); onTap?.(entry, direction) }
  const best = picks?.best

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold tracking-[-0.04em] text-ink sm:text-3xl">What to wear</h2>
        <button type="button" onClick={() => setLensOpen((v) => !v)} aria-expanded={lensOpen} className="min-h-11 shrink-0 rounded-full border border-[#d8d1c6] px-4 text-sm font-medium text-ink">Style: {styleLabel}</button>
      </div>

      {lensOpen ? (
        <div className="space-y-3 rounded-2xl border border-[#e8e2dc] bg-white p-3">
          <button type="button" aria-pressed={!style} onClick={() => onStyleChange?.(null)} className={`min-h-10 rounded-full border px-4 text-sm ${!style ? 'border-accent bg-accent text-white' : 'border-[#e8e2dc] bg-white text-slate-700'}`}>Any style</button>
          {aestheticGroups.map((group) => (
            <div key={group.id}>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.options.map((o) => <button key={o.id} type="button" aria-pressed={style === o.id} onClick={() => onStyleChange?.(o.id)} title={o.description} className={`min-h-10 rounded-full border px-4 text-sm ${style === o.id ? 'border-accent bg-accent text-white' : 'border-[#e8e2dc] bg-white text-slate-700'}`}>{o.label}</button>)}
              </div>
            </div>
          ))}
          {style ? <p className="text-sm text-slate-600">{aestheticOptions.find((o) => o.id === style)?.description}</p> : null}
        </div>
      ) : null}

      <div className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Occasion">
        {OCCASIONS.map((o) => <button key={o.id} type="button" aria-pressed={occasion === o.id} onClick={() => onOccasionChange?.(o.id)} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium ${occasion === o.id ? 'border-ink bg-ink text-white' : 'border-[#d8d1c6] bg-transparent text-ink'}`}>{o.label}</button>)}
      </div>

      {best ? (
        <>
          <Pick entry={best} onOpen={onOpenOutfit} onSave={() => onSaveOutfit(best)} onTap={tap} tapped={lastTap.id === best.id ? lastTap.direction : 0} />
          {picks.alternates.length ? (
            <div className="space-y-2.5">
              <h3 className="text-lg font-semibold tracking-tight text-ink">Also works</h3>
              {picks.alternates.map((entry) => <Alternate key={entry.id} entry={entry} onOpen={onOpenOutfit} onTap={tap} onSave={() => onSaveOutfit(entry)} />)}
            </div>
          ) : null}
        </>
      ) : (
        <div className="rounded-[24px] border border-dashed border-[#d9cec5] bg-white px-5 py-10 text-center">
          <h3 className="font-semibold text-ink">Nothing works for {picks?.occasion?.label?.toLowerCase() || 'this'} yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-slate-500">You need at least a top, a bottom and shoes that are marked available. Try another occasion or add a piece.</p>
        </div>
      )}

      <p className="text-[13px] leading-5 text-slate-500">
        Using only clothes marked available{unavailableCount ? `. ${unavailableCount} left out.` : '.'}
        {onResetTaps ? <button type="button" onClick={onResetTaps} className="ml-2 min-h-10 font-semibold text-accent">Reset my taps</button> : null}
      </p>
    </section>
  )
}
