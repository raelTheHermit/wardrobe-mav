import { LOOKS, LOOK_GROUPS } from './looks.js'

// The "style lens" choices shown to the user. Each one is a named look with its own rule card (data/looks.js).
export const aestheticOptions = LOOKS.map((look) => ({ id: look.id, label: look.label, description: look.blurb, group: look.group }))
export const aestheticGroups = LOOK_GROUPS.map((group) => ({ ...group, options: aestheticOptions.filter((o) => o.group === group.id) }))

export function getAestheticSummary(aestheticId) {
  return aestheticOptions.find((option) => option.id === aestheticId) || aestheticOptions[0]
}
