import { useCallback, useEffect, useMemo, useState } from 'react'
import WardrobeGrid from '../components/WardrobeGrid.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { wardrobeApi } from '../utils/api.js'
import { snapToPalette } from '../utils/colorSnap.js'
import { readPhotoColors } from '../utils/photoColor.js'
import { familyOf } from '../engine/garmentFeatures.js'
import { worthAdding } from '../engine/gaps.js'

const COLOR_OPTIONS = [
  { value: 'unknown', label: 'Not specified', hex: '#e8e2dc' },
  { value: 'ivory', label: 'Ivory', hex: '#f4f1e8' },
  { value: 'white', label: 'White', hex: '#ffffff' },
  { value: 'black', label: 'Black', hex: '#17161d' },
  { value: 'grey', label: 'Grey', hex: '#8b8e94' },
  { value: 'navy', label: 'Navy', hex: '#1f2f4a' },
  { value: 'blue', label: 'Blue', hex: '#4a7fc1' },
  { value: 'beige', label: 'Beige', hex: '#cdb99a' },
  { value: 'brown', label: 'Brown', hex: '#6b4a32' },
  { value: 'olive', label: 'Olive', hex: '#6b7340' },
  { value: 'green', label: 'Green', hex: '#2f6b4f' },
  { value: 'burgundy', label: 'Burgundy', hex: '#7a2236' },
  { value: 'yellow', label: 'Yellow', hex: '#e8c547' },
  { value: 'red', label: 'Red', hex: '#c93b3b' },
  { value: 'pink', label: 'Pink', hex: '#d99ab2' },
  { value: 'purple', label: 'Purple', hex: '#7c5ac5' },
]

const SIZE_OPTIONS = ['Not specified', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Custom']
const TYPE_OPTIONS = {
  top: ['tee', 'shirt', 'polo', 'hoodie', 'sweatshirt', 'knit', 'sweater', 'blouse', 'tank', 'dress'],
  bottom: ['jeans', 'trouser', 'chino', 'sweatpants', 'joggers', 'cargo', 'short', 'skirt', 'legging'],
  outerwear: ['jacket', 'bomber', 'overshirt', 'blazer', 'coat', 'cardigan', 'vest', 'parka'],
  accessory: ['bag', 'belt', 'scarf', 'hat', 'jewellery', 'sunglasses'],
  shoe: ['sneaker', 'loafer', 'heel', 'boot', 'sandals'],
}
const SUBTYPE_OPTIONS = {
  top: ['basic', 'button-up', 'oversized', 'fitted', 'linen', 'striped', 'graphic', 'cotton'],
  bottom: ['straight', 'wide-leg', 'slim', 'cargo', 'flare', 'linen', 'denim'],
  outerwear: ['structured', 'relaxed', 'cropped', 'oversized', 'tailored', 'layering'],
  accessory: ['leather', 'canvas', 'wool', 'metal', 'structured', 'minimal'],
  shoe: ['low-profile', 'chunky', 'sleek', 'ankle-height', 'workwear', 'dress'],
}

const CATEGORY_LABELS = { top: 'Tops', bottom: 'Bottoms', outerwear: 'Outerwear', accessory: 'Accessories', shoe: 'Shoes' }
const CATEGORY_BY_TYPE = Object.fromEntries(
  Object.entries(TYPE_OPTIONS).flatMap(([category, types]) => types.map((type) => [type, category])),
)
const FEEL_OPTIONS = [['tight', 'Tight'], ['close', 'Close fit'], ['comfortable', 'Comfortable'], ['roomy', 'Roomy'], ['baggy', 'Very baggy']]
const TOP_HEM_OPTIONS = [['cropped', 'Above waist'], ['waist', 'Waist'], ['hip', 'Hip'], ['thigh', 'Thigh'], ['knee', 'Knee or lower']]
const BOTTOM_HEM_OPTIONS = [['short', 'Above ankle'], ['ankle', 'At the ankle'], ['break', 'Touches shoes'], ['pooling', 'Pools on the floor']]
// Not 0.5, which the engine reads as "unknown".
const PATTERN_OPTIONS = [['', 'Not sure'], ['solid', 'Plain'], ['striped', 'Striped'], ['checked', 'Checked or plaid'], ['print', 'Printed (including Ankara)'], ['floral', 'Floral'], ['textured', 'Textured (knit, ribbed)']]
const MATERIAL_OPTIONS = [['', 'Not sure'], ['cotton', 'Cotton'], ['linen', 'Linen'], ['wool', 'Wool'], ['cashmere', 'Cashmere'], ['denim', 'Denim'], ['leather', 'Leather'], ['suede', 'Suede'], ['polyester', 'Polyester'], ['nylon', 'Nylon'], ['fleece', 'Fleece'], ['knit', 'Knit'], ['silk', 'Silk'], ['corduroy', 'Corduroy'], ['canvas', 'Canvas'], ['jersey', 'Jersey (t-shirt fabric)'], ['lace', 'Lace or brocade'], ['other', 'Other']]
const GOOD_FOR_OPTIONS = [['hot_weather', 'Hot weather'], ['cold_weather', 'Cold weather'], ['rain_protection', 'Rain'], ['workday', 'Work'], ['smart_casual', 'Smart casual'], ['evening', 'Evening'], ['formal', 'Church or event'], ['weekend', 'Weekend'], ['loungewear', 'Lounge']]
const FORMALITY_OPTIONS = [['', 'Let Fitzii decide'], [0.15, 'Very relaxed'], [0.35, 'Easygoing'], [0.55, 'Smart casual'], [0.75, 'Polished'], [0.95, 'Dressy']]

const titleCase = (value) => value.charAt(0).toUpperCase() + value.slice(1)
function autoName(draft) {
  const colour = draft.color && draft.color !== 'unknown' ? `${titleCase(draft.color)} ` : ''
  return `${colour}${draft.type || 'garment'}`
}

function ChipRow({ legend, options, value, onChange }) {
  return (
    <div role="group" aria-label={legend}>
      <p className="mb-1 text-xs font-medium uppercase tracking-[0.08em] text-slate-500">{legend}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([key, label]) => (
          <button type="button" key={key} aria-pressed={value === key} className={value === key ? 'pill active' : 'pill'} onClick={() => onChange(value === key ? '' : key)}>{label}</button>
        ))}
      </div>
    </div>
  )
}

const blankDraft = {
  id: '',
  name: '',
  category: 'top',
  type: 'tee',
  subtype: 'basic',
  brand: '',
  size: '',
  sizeSystem: 'us',
  status: 'available',
  color: 'unknown',
  hex: '',
  fit: '',
  style: '',
  aesthetic: '',
  pattern: '',
  material: '',
  visual_attributes: { primary_colors: [], secondary_colors: [], pattern: 'unknown', texture: '' },
  attributes: { formality_estimate: null, visual_weight_estimate: null, seasonal_suitability: [], functional_tags: [] },
  fit_and_proportions: { apparent_fit: '', silhouette: '', relative_volume: '', relative_length: '' },
  fit_check: { feel: '', hem: '' },
  measureUnit: 'cm',
  measureInputs: { inseam: '', sleeve: '', collar: '' },
}

// Optional garment measurements: the form takes cm or inches, the engine stores cm (collar in inches).
function buildMeasurements(draft) {
  const toNumber = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : null }
  const inch = draft.measureUnit === 'in'
  const inseam = toNumber(draft.measureInputs?.inseam)
  const sleeve = toNumber(draft.measureInputs?.sleeve)
  const collar = toNumber(draft.measureInputs?.collar)
  const out = {}
  if (inseam) out.inseamCm = Math.round(inseam * (inch ? 2.54 : 1) * 10) / 10
  if (sleeve) out.sleeveCm = Math.round(sleeve * (inch ? 2.54 : 1) * 10) / 10
  if (collar) out.collarIn = Math.round((inch ? collar : collar / 2.54) * 100) / 100
  return out // an empty object on purpose: the backend merges extras, so {} is how a cleared field is saved
}

function measureInputsFrom(garment) {
  const m = garment?.measurements || {}
  const r = (v) => (v ? String(Math.round(v * 10) / 10) : '')
  return { inseam: r(m.inseamCm), sleeve: r(m.sleeveCm), collar: r(m.collarIn ? m.collarIn * 2.54 : null) }
}

function buildGarmentFromDraft(draft) {
  return {
    measurements: buildMeasurements(draft),
    id: draft.id || `g-${Date.now()}`,
    name: draft.name || 'Untitled garment',
    category: draft.category || 'top',
    type: draft.type || 'tee',
    subtype: draft.subtype || '',
    brand: draft.brand || '',
    size: draft.size || '',
    sizeSystem: draft.sizeSystem || 'us',
    status: draft.status || 'available',
    color: draft.color || 'unknown',
    hex: draft.hex || '#d9d9d9',
    style: draft.style || '',
    aesthetic: draft.aesthetic || '',
    pattern: draft.pattern || 'unknown',
    material: draft.material || 'unknown',
    fit: draft.fit || '',
    silhouette: draft.fit_and_proportions?.silhouette || '',
    season: draft.season || 'all',
    fit_check: { feel: draft.fit_check?.feel || '', hem: draft.fit_check?.hem || '' },
    visual_attributes: {
      primary_colors: draft.visual_attributes?.primary_colors || [draft.color || 'unknown'],
      secondary_colors: draft.visual_attributes?.secondary_colors || [],
      pattern: draft.visual_attributes?.pattern || draft.pattern || 'unknown',
      texture: draft.visual_attributes?.texture || '',
      visible_details: draft.visible_details || '',
    },
    attributes: {
      formality_estimate: draft.attributes?.formality_estimate === '' ? null : draft.attributes?.formality_estimate ?? null,
      visual_weight_estimate: draft.attributes?.visual_weight_estimate === '' ? null : draft.attributes?.visual_weight_estimate ?? null,
      seasonal_suitability: draft.attributes?.seasonal_suitability || [],
      functional_tags: draft.attributes?.functional_tags || [],
    },
    fit_and_proportions: {
      apparent_fit: draft.fit_and_proportions?.apparent_fit || draft.fit || '',
      silhouette: draft.fit_and_proportions?.silhouette || '',
      relative_volume: draft.fit_and_proportions?.relative_volume || '',
      relative_length: draft.fit_and_proportions?.relative_length || '',
      optional_measurements: draft.fit_and_proportions?.optional_measurements || {},
    },
  }
}

const TABS = [['all', 'All'], ['top', 'Tops'], ['bottom', 'Bottoms'], ['shoe', 'Shoes'], ['other', 'Layers & more']]
const tabOf = (family) => (family === 'top' || family === 'onepiece' ? 'top' : family === 'bottom' ? 'bottom' : family === 'footwear' ? 'shoe' : 'other')

function Field({ label, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      {label}
      {children}
    </label>
  )
}

export default function Wardrobe({ garments, profile, onSelectGarment, onAddGarment, onUpdateGarment, onImageUpdate, onDeleteGarment, onToggleGarmentAvailability, onExportWardrobe, onImportWardrobe }) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [mode, setMode] = useState('quick')
  const [draft, setDraft] = useState(blankDraft)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [photoColors, setPhotoColors] = useState([])
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const visibleGarments = useMemo(() => {
    return garments.filter((garment) => {
      const matchesSearch = !search || garment.name?.toLowerCase().includes(search.toLowerCase())
      const matchesStatus = statusFilter === 'all' || garment.status === statusFilter
      const family = familyOf(garment)
      const matchesCategory = categoryFilter === 'all' || tabOf(family) === categoryFilter
      return matchesSearch && matchesStatus && matchesCategory
    })
  }, [categoryFilter, garments, search, statusFilter])

  const washCount = useMemo(() => garments.filter((g) => g.status === 'unavailable').length, [garments])
  const gap = useMemo(() => worthAdding(garments, profile), [garments, profile])

  const closeForm = useCallback(() => {
    setIsFormOpen(false)
    setEditingId(null)
    setImageFile(null); setPhotoColors([])
    setDraft(blankDraft)
    setFormError('')
  }, [])

  useEffect(() => {
    if (!isFormOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !isSaving) closeForm()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [closeForm, isFormOpen, isSaving])

  const openNew = () => {
    setDraft(blankDraft)
    setEditingId(null)
    setImageFile(null); setPhotoColors([])
    setMode('quick')
    setFormError('')
    setIsFormOpen(true)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const garment = buildGarmentFromDraft(draft.name.trim() ? draft : { ...draft, name: autoName(draft) })
    const file = imageFile
    const targetId = editingId
    setIsSaving(true)
    setFormError('')
    try {
      let saved = garment
      if (targetId) {
        await onUpdateGarment?.({ ...garment, id: targetId })
        saved = { ...garment, id: targetId }
      } else {
        saved = await onAddGarment?.(garment) || garment
      }
      if (file && saved?.id) {
        try {
          onImageUpdate?.(await wardrobeApi.upload(saved.id, file))
        } catch {
          setEditingId(saved.id)
          setDraft({ ...draft, id: saved.id })
          setImageFile(null); setPhotoColors([])
          setFormError('The garment was saved, but its photo could not upload. Reconnect and choose the photo again.')
          return
        }
      }
      closeForm()
    } catch (error) {
      setFormError(error?.message || 'We could not save this garment. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDraftChange = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setFormError('')
  }
  const text = (field) => ({ className: 'input', value: draft[field] ?? '', onChange: (e) => handleDraftChange(field, e.target.value) })
  const handleTypeChange = (nextType) => {
    const nextCategory = CATEGORY_BY_TYPE[nextType] || 'top'
    setDraft((current) => ({
      ...current,
      type: nextType,
      category: nextCategory,
      subtype: nextCategory === current.category ? current.subtype : SUBTYPE_OPTIONS[nextCategory][0],
    }))
    setFormError('')
  }
  const applyColor = (name, hex) => {
    setDraft((current) => ({ ...current, color: name, hex, visual_attributes: { ...current.visual_attributes, primary_colors: [name] } }))
    setFormError('')
  }
  // The engine's colour rules are keyed by name, so a picked hex is snapped to the closest named colour.
  const handleColorPick = (hex) => applyColor(snapToPalette(hex)?.name || 'unknown', hex)
  // Read colours from the chosen photo (plain pixel maths, nothing leaves the device). The top one fills
  // the colour only if none is set yet; the rest are offered as one-tap choices.
  const handlePhoto = async (file) => {
    setImageFile(file || null)
    setPhotoColors([])
    if (!file) return
    try {
      const found = await readPhotoColors(file)
      setPhotoColors(found)
      setDraft((current) => (current.hex && current.hex !== '#d9d9d9' ? current : found[0] ? { ...current, color: found[0].name, hex: found[0].hex, visual_attributes: { ...current.visual_attributes, primary_colors: [found[0].name] } } : current))
    } catch {
      // The photo still uploads; the colour just stays manual.
    }
  }
  const setFitCheck = (field, value) => handleDraftChange('fit_check', { ...draft.fit_check, [field]: value })
  const formality = draft.attributes?.formality_estimate ?? ''
  const fitCheckApplies = ['top', 'bottom', 'outerwear'].includes(draft.category)
  const colorLabel = draft.color && draft.color !== 'unknown'
    ? COLOR_OPTIONS.find((option) => option.value === draft.color)?.label || titleCase(draft.color)
    : 'Not picked yet'
  const subtypeChoices = SUBTYPE_OPTIONS[draft.category] || SUBTYPE_OPTIONS.top

  return (
    <section className="space-y-6">
      <PageHeader eyebrow="Closet" title="Wardrobe overview">
        <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={onExportWardrobe}>Export</button>
        <label className="btn-secondary flex-1 sm:flex-none">
          Import
          <input type="file" accept="application/json" className="sr-only" onChange={onImportWardrobe} />
        </label>
        <button type="button" className="btn-primary w-full sm:w-auto" onClick={openNew}>+ Add clothing</button>
      </PageHeader>

      <div className="space-y-3">
        <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search garments" aria-label="Search garments" />
        <div className="hide-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filter closet">
          {TABS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={categoryFilter === id} onClick={() => setCategoryFilter(id)} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium ${categoryFilter === id ? 'border-accent bg-accent text-white' : 'border-[#d8d1c6] bg-white text-ink'}`}>{label}</button>
          ))}
          <button type="button" aria-pressed={statusFilter === 'unavailable'} onClick={() => setStatusFilter(statusFilter === 'unavailable' ? 'all' : 'unavailable')} className={`min-h-11 shrink-0 rounded-full border px-4 text-sm font-medium ${statusFilter === 'unavailable' ? 'border-accent bg-accent text-white' : 'border-[#d8d1c6] bg-white text-ink'}`}>In the wash ({washCount})</button>
        </div>
        <p className="text-[13px] text-slate-600">Tap a piece to mark it in the wash. The picks skip anything in the wash.</p>
      </div>

      {isFormOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-[#211a20]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onClick={() => { if (!isSaving) closeForm() }}>
          <div role="dialog" aria-modal="true" aria-labelledby="garment-form-title" className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-[26px] bg-[#fffdfa] p-4 shadow-2xl sm:rounded-[26px] sm:p-6" onClick={(e) => e.stopPropagation()}>
            <form noValidate onSubmit={handleSubmit}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-accent">{editingId ? 'Edit clothing' : 'Add clothing'}</p>
                <h2 id="garment-form-title" className="text-2xl font-semibold tracking-tight text-ink">{mode === 'quick' ? 'Quick add' : 'Detailed add'}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={mode === 'quick' ? 'pill active' : 'pill'} onClick={() => setMode('quick')}>Quick</button>
                <button type="button" className={mode === 'detailed' ? 'pill active' : 'pill'} onClick={() => setMode('detailed')}>Detailed</button>
              <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-[#e8e2dc] text-xl text-slate-500 hover:bg-[#f5f0eb] disabled:opacity-50" onClick={closeForm} disabled={isSaving} aria-label="Close garment form">×</button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Garment image" className="sm:col-span-2">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={(e) => handlePhoto(e.target.files?.[0] || null)}
                  className="block w-full rounded-xl border border-dashed border-[#d9cec5] bg-[#fbfaf8] p-3 text-sm text-slate-600 file:mr-3 file:min-h-10 file:rounded-lg file:border-0 file:bg-accent-soft file:px-3 file:py-2 file:text-sm file:font-semibold file:text-accent hover:file:bg-[#eadbe0]"
                />
              </Field>

              <Field label="What is it?">
                <select className="input" value={draft.type} onChange={(e) => handleTypeChange(e.target.value)}>
                  {Object.entries(TYPE_OPTIONS).map(([category, types]) => (
                    <optgroup key={category} label={CATEGORY_LABELS[category]}>
                      {types.map((option) => <option key={option} value={option}>{option}</option>)}
                    </optgroup>
                  ))}
                </select>
              </Field>
              <Field label="Size on the label">
                <select className="input" value={draft.size} onChange={(e) => handleDraftChange('size', e.target.value)}>
                  {SIZE_OPTIONS.map((option) => <option key={option} value={option === 'Not specified' ? '' : option}>{option}</option>)}
                </select>
              </Field>

              <div className="field sm:col-span-2">
                Colour
                <div className="flex flex-wrap items-center gap-2">
                  <input type="color" aria-label="Pick the exact colour" value={draft.hex || '#808080'} onChange={(e) => handleColorPick(e.target.value)} className="h-10 w-14 cursor-pointer rounded-lg border border-[#e8e2dc] bg-white p-1" />
                  {COLOR_OPTIONS.filter((option) => option.value !== 'unknown').map((option) => (
                    <button type="button" key={option.value} title={option.label} aria-label={option.label} aria-pressed={draft.color === option.value} onClick={() => applyColor(option.value, option.hex)} className={`h-8 w-8 rounded-full border-2 ${draft.color === option.value ? 'border-slate-900' : 'border-white shadow-[0_0_0_1px_#e8e2dc]'}`} style={{ background: option.hex }} />
                  ))}
                  <span className="text-sm font-medium text-slate-700">{colorLabel}</span>
                </div>
                {photoColors.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2" aria-label="Colours found in your photo">
                    <span className="text-xs font-normal text-slate-500">From your photo:</span>
                    {photoColors.map((c) => (
                      <button type="button" key={c.hex} title={`${c.name} (${Math.round(c.share * 100)}%)`} aria-label={`Use ${c.name} from the photo`} aria-pressed={draft.hex === c.hex} onClick={() => handleColorPick(c.hex)} className={`h-8 w-8 rounded-full border-2 ${draft.hex === c.hex ? 'border-slate-900' : 'border-white shadow-[0_0_0_1px_#e8e2dc]'}`} style={{ background: c.hex }} />
                    ))}
                  </div>
                )}
                <p className="text-xs font-normal text-slate-500">Pick a swatch, or use the picker for the exact shade. Fitzii matches it to the closest named colour.</p>
              </div>

              {fitCheckApplies ? (
                <div className="sm:col-span-2 space-y-3 rounded-xl border border-[#e8e2dc] bg-[#fbfaf8] p-3">
                  <p className="text-sm font-semibold">How does it fit you? <span className="font-normal text-slate-500">(optional, two taps)</span></p>
                  <ChipRow legend="On your body it feels" options={FEEL_OPTIONS} value={draft.fit_check?.feel} onChange={(value) => setFitCheck('feel', value)} />
                  <ChipRow legend={draft.category === 'bottom' ? 'The hem (length) is' : 'The hem hits'} options={draft.category === 'bottom' ? BOTTOM_HEM_OPTIONS : TOP_HEM_OPTIONS} value={draft.fit_check?.hem} onChange={(value) => setFitCheck('hem', value)} />
                </div>
              ) : null}

              {mode === 'detailed' && fitCheckApplies ? (
                <div className="sm:col-span-2 space-y-3 rounded-xl border border-[#e8e2dc] bg-[#fbfaf8] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">Measurements of this piece <span className="font-normal text-slate-500">(optional)</span></p>
                    <div className="flex gap-1" role="group" aria-label="Unit">
                      {['cm', 'in'].map((u) => (
                        <button key={u} type="button" aria-pressed={draft.measureUnit === u} onClick={() => handleDraftChange('measureUnit', u)} className={`min-h-9 rounded-lg border px-3 text-xs font-medium ${draft.measureUnit === u ? 'border-accent bg-accent text-white' : 'border-[#d8d1c6] bg-white'}`}>{u}</button>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">Leave blank to use typical lengths for the size. Fitzii only warns when the gap is clear.</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {draft.category === 'bottom' ? (
                      <Field label={`Inseam (${draft.measureUnit})`}><input className="input" type="number" inputMode="decimal" min="0" step="0.1" value={draft.measureInputs?.inseam ?? ''} onChange={(e) => handleDraftChange('measureInputs', { ...draft.measureInputs, inseam: e.target.value })} placeholder={draft.measureUnit === 'cm' ? '81' : '32'} /><span className="text-xs font-normal text-slate-500">Crotch seam to the bottom of the leg.</span></Field>
                    ) : (
                      <>
                        <Field label={`Sleeve length (${draft.measureUnit})`}><input className="input" type="number" inputMode="decimal" min="0" step="0.1" value={draft.measureInputs?.sleeve ?? ''} onChange={(e) => handleDraftChange('measureInputs', { ...draft.measureInputs, sleeve: e.target.value })} placeholder={draft.measureUnit === 'cm' ? '65' : '25.5'} /><span className="text-xs font-normal text-slate-500">Shoulder seam to the cuff. Long sleeves only.</span></Field>
                        <Field label={`Collar size (${draft.measureUnit})`}><input className="input" type="number" inputMode="decimal" min="0" step="0.1" value={draft.measureInputs?.collar ?? ''} onChange={(e) => handleDraftChange('measureInputs', { ...draft.measureInputs, collar: e.target.value })} placeholder={draft.measureUnit === 'cm' ? '41' : '16'} /><span className="text-xs font-normal text-slate-500">Button-up shirts only. Printed in the neck label.</span></Field>
                      </>
                    )}
                  </div>
                </div>
              ) : null}

              {mode === 'detailed' ? (
                <>
                  <Field label="Name (we name it for you if left empty)"><input {...text('name')} placeholder="e.g. Grey heavyweight hoodie" /></Field>
                  <Field label="Brand"><input {...text('brand')} placeholder="Optional" /></Field>
                  <Field label="How dressy is it?">
                    <select className="input" value={formality} onChange={(e) => handleDraftChange('attributes', { ...draft.attributes, formality_estimate: e.target.value === '' ? null : Number(e.target.value) })}>
                      {FORMALITY_OPTIONS.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
                    </select>
                  </Field>
                  <Field label="Cut it was designed with">
                    <select className="input" value={draft.fit} onChange={(e) => handleDraftChange('fit', e.target.value)}>
                      {['', 'fitted', 'regular', 'relaxed', 'oversized'].map((option) => <option key={option} value={option}>{option || 'Not sure'}</option>)}
                    </select>
                  </Field>
                  <Field label="Subtype">
                    <select className="input" value={draft.subtype} onChange={(e) => handleDraftChange('subtype', e.target.value)}>
                      {subtypeChoices.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </Field>
                  <Field label="Availability">
                    <select className="input" value={draft.status} onChange={(e) => handleDraftChange('status', e.target.value)}>
                      <option value="available">Available</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </Field>
                  <Field label="Pattern">
                    <select className="input" value={draft.pattern || ''} onChange={(e) => handleDraftChange('pattern', e.target.value)}>
                      {PATTERN_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </Field>
                  <Field label="Material">
                    <select className="input" value={draft.material || ''} onChange={(e) => handleDraftChange('material', e.target.value)}>
                      {MATERIAL_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                  </Field>
                  <div className="field sm:col-span-2">
                    Good for
                    <div className="flex flex-wrap gap-2">
                      {GOOD_FOR_OPTIONS.map(([value, label]) => {
                        const tags = draft.attributes?.functional_tags || []
                        const on = tags.includes(value)
                        return <button type="button" key={value} aria-pressed={on} onClick={() => handleDraftChange('attributes', { ...draft.attributes, functional_tags: on ? tags.filter((t) => t !== value) : [...tags, value] })} className={`min-h-10 rounded-full border px-3 text-sm ${on ? 'border-accent bg-accent text-white' : 'border-[#e8e2dc] bg-white text-slate-700'}`}>{label}</button>
                      })}
                    </div>
                    <p className="text-xs font-normal text-slate-500">Optional. Leave empty and Fitzii works it out from the type and material.</p>
                  </div>
                </>
              ) : null}
            </div>

            {formError ? <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{formError}</p> : null}
            <div className="sticky bottom-0 -mx-4 -mb-4 mt-5 flex justify-end gap-2 border-t border-[#eee8e2] bg-[#fffdfa]/95 p-4 backdrop-blur sm:static sm:mx-0 sm:mb-0 sm:border-0 sm:bg-transparent sm:p-0">
              <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={closeForm} disabled={isSaving}>Cancel</button>
              <button type="submit" className="btn-primary flex-1 sm:flex-none" disabled={isSaving}>{isSaving ? 'Saving…' : editingId ? 'Save changes' : 'Save garment'}</button>
            </div>
            </form>
          </div>
        </div>
      ) : null}

      <WardrobeGrid
        garments={visibleGarments}
        profile={profile}
        onEdit={(garment) => {
          setEditingId(garment.id)
          setDraft({
            ...blankDraft,
            ...garment,
            visual_attributes: garment.visual_attributes || blankDraft.visual_attributes,
            attributes: garment.attributes || blankDraft.attributes,
            fit_and_proportions: garment.fit_and_proportions || blankDraft.fit_and_proportions,
            measureUnit: 'cm',
            measureInputs: measureInputsFrom(garment),
          })
          setIsFormOpen(true)
          setMode('detailed')
        }}
        onToggleAvailability={onToggleGarmentAvailability}
        onDelete={onDeleteGarment}
      />

      <div className="rounded-2xl bg-[#e3ede8] p-4 text-sm leading-6 text-ink">
        <strong className="block">Worth adding</strong>
        {gap ? gap.text : 'Nothing obvious is missing. Your closet already covers the occasions Fitzii checks.'}
      </div>
    </section>
  )
}
