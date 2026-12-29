import { contrast, paintOf, tokens } from '@piano/tokens'

interface Shade {
  readonly name: string
  readonly value: string
}

const SHADES = Object.entries(tokens.palette).map(([name, value]): Shade => ({ name, value }))

const familyOf = (name: string) => name.split('-')[1] ?? name

export const FAMILIES = [
  'red',
  'orange',
  'yellow',
  'green',
  'teal',
  'sky',
  'blue',
  'violet',
  'pink',
] as const
export type Family = (typeof FAMILIES)[number]

const DARK_TEXT = 'text-(--p-ink-950)'
const LIGHT_TEXT = 'text-(--p-ink-0)'
export const INK_ON: Readonly<Record<Family, string>> = {
  red: DARK_TEXT,
  orange: DARK_TEXT,
  yellow: DARK_TEXT,
  green: DARK_TEXT,
  teal: DARK_TEXT,
  sky: DARK_TEXT,
  blue: LIGHT_TEXT,
  violet: LIGHT_TEXT,
  pink: DARK_TEXT,
}

const INKS = ['p-ink-950', 'p-ink-0'] as const

const stepOf = (name: string) => name.split('-')[2] ?? name

export const rampOf = (family: string) =>
  SHADES.filter(({ name }) => familyOf(name) === family).map(({ name, value }) => {
    const [dark, light] = INKS
    const onDark = contrast(tokens.palette[dark], value)
    const onLight = contrast(tokens.palette[light], value)
    return {
      name,
      value,
      step: stepOf(name),
      ink: onDark >= onLight ? dark : light,
      ratio: Math.max(onDark, onLight),
    }
  })

const NOT_COLOURS = /^(shadow|window|mark-wash)/

const JOBS = {
  text: /^(muted-)?foreground$/,
  surfaces: /^(background|card|popover)$/,
  fills: /^muted(-strong)?$/,
  lines: /^(layer-edge|border|input|ring)$/,
  acts: /^primary/,
  plays: /^play/,
  chosen: /^chosen/,
  link: /^link$/,
  learned: /^success/,
  warning: /^warning$/,
  wrong: /^destructive/,
  heart: /^heart$/,
  inverse: /^inverse/,
  tints: /^tint-/,
  medals: /^medal-/,
  track: /^track$/,
  loop: /^loop$/,
  scrim: /^scrim$/,
  fixed: /^(ink|paper)$/,
  chordTones: /^role-/,
  hands: /^hand-/,
  voices: /^voice-/,
  pitches: /^pitch-/,
  keys: /^key-/,
} as const

type RoleJob = keyof typeof JOBS

const isRoleJob = (value: string): value is RoleJob => Object.hasOwn(JOBS, value)
const JOB_IDS = Object.keys(JOBS).filter(isRoleJob)

const night: Readonly<Record<string, string>> = tokens.night
const plain = (value: string) => value.replace(/var\(--([\w-]+)\)/g, '$1')

export const SCALES = [...FAMILIES, 'ink' as const].map((family) => ({
  family,
  shades: rampOf(family),
}))

const ROLES = Object.entries(tokens.day)
  .filter(([name]) => !NOT_COLOURS.test(name))
  .map(([name, value]) => ({
    name,
    day: { from: plain(value), paint: paintOf(value, 'day') },
    night: { from: plain(night[name] ?? value), paint: paintOf(night[name] ?? value, 'night') },
  }))

export const ROLES_WITHOUT_A_JOB = ROLES.filter(
  ({ name }) => !JOB_IDS.some((job) => JOBS[job].test(name)),
).map(({ name }) => name)

const partsOf = (name: string) => name.split('-').length

export const ROLES_BY_JOB = JOB_IDS.map((job) => ({
  job,
  roles: ROLES.filter(({ name }) => JOBS[job].test(name)).toSorted(
    (a, b) => partsOf(a.name) - partsOf(b.name),
  ),
}))
