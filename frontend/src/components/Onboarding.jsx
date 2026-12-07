import { useState } from 'react'
import { aestheticGroups, aestheticOptions } from '../data/aesthetics.js'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']
const LOOSE = [['fitted', 'Fitted'], ['regular', 'Regular'], ['relaxed', 'Relaxed'], ['oversized', 'Oversized, on purpose']]

const palette = [
    ['ivory', '#f4f1e8'], ['white', '#ffffff'], ['black', '#17161d'], ['grey', '#8b8e94'],
    ['navy', '#1f2f4a'], ['blue', '#4a7fc1'], ['beige', '#cdb99a'], ['brown', '#6b4a32'],
    ['olive', '#6b7340'], ['green', '#2f6b4f'], ['burgundy', '#7a2236'], ['yellow', '#e8c547'],
]

export default function Onboarding({ name, initialPreferences, initialAesthetic, initialProfile, onFinish, onSkip }) {
    const [step, setStep] = useState(0)
    const [looks, setLooks] = useState(initialAesthetic ? [initialAesthetic] : [])
    const [topSize, setTopSize] = useState(initialProfile?.usualSize || '')
    const [bottomSize, setBottomSize] = useState(initialProfile?.usualBottomSize || '')
    const [loose, setLoose] = useState(initialProfile?.fitPreferences?.tops || 'regular')
    const [colors, setColors] = useState(initialPreferences?.colors || [])
    const total = 3

    const toggleLook = (id) => setLooks((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id].slice(-2)))

    const toggleColor = (color) => {
        setColors((current) => (
            current.includes(color) ? current.filter((entry) => entry !== color) : [...current, color]
        ))
    }

    const finish = () => {
        onFinish({
            aesthetic: looks[0] || null,
            preferences: {
                ...initialPreferences,
                styles: looks,
                colors: colors.length ? colors : initialPreferences?.colors,
            },
            profilePatch: {
                usualSize: topSize,
                usualBottomSize: bottomSize,
                fitPreferences: { tops: loose, bottoms: loose === 'oversized' ? 'relaxed' : loose },
            },
        })
    }

    return (
        <div className="flex min-h-dvh items-center justify-center bg-[#f8f6f2] p-3 sm:p-5">
            <div className="w-full max-w-xl space-y-5 rounded-[26px] border border-[#e8e2dc] bg-[#fffdfa] p-5 shadow-[0_16px_45px_rgba(42,31,35,0.07)] sm:space-y-6 sm:p-8">
                <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                        <p className="font-semibold text-accent">Step {step + 1} of {total}</p>
                        <button type="button" className="min-h-10 px-2 text-slate-500 hover:text-slate-800" onClick={onSkip}>Skip for now</button>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}>
                        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((step + 1) / total) * 100}%` }} />
                    </div>
                </div>

                {step === 0 ? (
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-xl font-semibold leading-snug tracking-tight text-ink sm:text-2xl">{name ? `Nice to meet you, ${name}.` : 'Nice to meet you.'} How do you like to dress?</h2>
                            <p className="mt-1 text-slate-600">Pick one or two looks. Not sure? Skip it and Fitzii will suggest from what you own.</p>
                        </div>
                        {aestheticGroups.map((group) => (
                            <div key={group.id}>
                                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{group.label}</p>
                                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                                    {group.options.map((option) => (
                                        <button key={option.id} type="button" aria-pressed={looks.includes(option.id)} onClick={() => toggleLook(option.id)} className={`min-h-16 rounded-2xl border-2 p-3 text-left transition ${looks.includes(option.id) ? 'border-accent bg-accent-soft' : 'border-[#e8e2dc] bg-white'}`}>
                                            <span className="block text-[15px] font-semibold text-ink">{option.label}</span>
                                            <span className="mt-0.5 block text-xs leading-snug text-slate-600">{option.description}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </section>
                ) : null}

                {step === 1 ? (
                    <section className="space-y-4">
                        <div>
                            <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">Which colors do you love wearing?</h2>
                            <p className="mt-1 text-slate-600">Choose as many as you like.</p>
                        </div>
                            <div className="grid grid-cols-2 gap-2 min-[390px]:grid-cols-3 sm:grid-cols-4">
                            {palette.map(([label, hex]) => {
                                const active = colors.includes(label)
                                return (
                                    <button
                                        key={label}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => toggleColor(label)}
                                        className={`flex min-h-11 items-center gap-2 rounded-xl border p-2.5 text-sm font-medium capitalize transition ${active ? 'border-accent bg-accent-soft' : 'border-[#e8e2dc] hover:bg-slate-50'}`}
                                    >
                                        <span className="h-5 w-5 shrink-0 rounded-full ring-1 ring-slate-300" style={{ background: hex }} />
                                        {label}
                                    </button>
                                )
                            })}
                        </div>
                    </section>
                ) : null}

                {step === 2 ? (
                    <section className="space-y-5">
                        <div>
                            <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">What size do you usually buy?</h2>
                            <p className="mt-1 text-slate-600">No tape measure needed. Fitzii compares every piece you add to this, so it can tell when something is too big or too small for you.</p>
                        </div>
                        <div>
                            <p className="mb-2 text-sm font-semibold">Tops</p>
                            <div className="flex flex-wrap gap-2">{SIZES.map((size) => <button key={size} type="button" aria-pressed={topSize === size} onClick={() => setTopSize(size)} className={`min-h-11 min-w-12 rounded-xl border px-3 text-sm font-medium ${topSize === size ? 'border-ink bg-ink text-white' : 'border-[#d8d1c6] bg-white text-ink'}`}>{size}</button>)}</div>
                        </div>
                        <div>
                            <p className="mb-2 text-sm font-semibold">Bottoms <span className="font-normal text-slate-500">(optional, defaults to your top size)</span></p>
                            <div className="flex flex-wrap gap-2">{SIZES.map((size) => <button key={size} type="button" aria-pressed={bottomSize === size} onClick={() => setBottomSize(bottomSize === size ? '' : size)} className={`min-h-11 min-w-12 rounded-xl border px-3 text-sm font-medium ${bottomSize === size ? 'border-ink bg-ink text-white' : 'border-[#d8d1c6] bg-white text-ink'}`}>{size}</button>)}</div>
                        </div>
                        <div>
                            <p className="mb-2 text-sm font-semibold">How loose do you like your clothes?</p>
                            <div className="flex flex-wrap gap-2">{LOOSE.map(([value, label]) => <button key={value} type="button" aria-pressed={loose === value} onClick={() => setLoose(value)} className={`min-h-11 rounded-full border px-4 text-sm ${loose === value ? 'border-accent bg-accent text-white' : 'border-[#d8d1c6] bg-white text-ink'}`}>{label}</button>)}</div>
                        </div>
                        {!topSize ? <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Without a usual size, Fitzii can't judge fit, so oversized pieces won't be flagged.</p> : null}
                    </section>
                ) : null}

                <div className="sticky bottom-0 -mx-5 -mb-5 flex items-center justify-between border-t border-[#eee8e2] bg-[#fffdfa]/95 px-5 py-4 backdrop-blur sm:static sm:mx-0 sm:mb-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pb-0">
                    <button type="button" className="btn-secondary" disabled={step === 0} onClick={() => setStep((current) => current - 1)}>Back</button>
                    {step < total - 1 ? (
                        <button type="button" className="btn-primary" onClick={() => setStep((current) => current + 1)}>Next</button>
                    ) : (
                        <button type="button" className="btn-primary" onClick={finish}>Finish setup</button>
                    )}
                </div>
            </div>
        </div>
    )
}
