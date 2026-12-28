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
  'lime',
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
  lime: DARK_TEXT,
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

const NOT_COLOURS = /^(radius|elevation|window|shade-|mark-wash)/

const ROLE_GROUPS = {
  notation: /^(role|on-role|hand|roll|voice|print|played|slip|bar-on)/,
  keys: /(^|-)key-/,
  paints: /paint/,
  app: /./,
} as const

export type RoleGroup = keyof typeof ROLE_GROUPS

const isRoleGroup = (value: string): value is RoleGroup => Object.hasOwn(ROLE_GROUPS, value)
const ROLE_GROUP_IDS = Object.keys(ROLE_GROUPS).filter(isRoleGroup)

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
    group: ROLE_GROUP_IDS.find((id) => ROLE_GROUPS[id].test(name)) ?? 'app',
  }))

export const ROLES_BY_GROUP = (['app', 'paints', 'notation', 'keys'] as const).map((group) => ({
  group,
  roles: ROLES.filter((role) => role.group === group),
}))
