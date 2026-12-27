import { tokens } from '@piano/tokens'

interface Shade {
  readonly name: string
  readonly value: string
}

const JOINED: Readonly<Record<string, string>> = {
  white: 'paper',
  line: 'paper',
  bed: 'paper',
  control: 'ink',
  umber: 'ink',
  black: 'ink',
  night: 'dusk',
  teal: 'sky',
  ochre: 'honey',
  ember: 'copper',
  rust: 'copper',
  crimson: 'brick',
}

function lightness(value: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((at) =>
    Number.parseInt(value.slice(at, at + 2), 16),
  )
  return 0.299 * red + 0.587 * green + 0.114 * blue
}

const familyOf = (name: string) => {
  const family = name.split('-')[1] ?? name
  return JOINED[family] ?? family
}

const SHADES = Object.entries(tokens.palette).map(([name, value]): Shade => ({ name, value }))

export const SCALES = [...new Set(SHADES.map(({ name }) => familyOf(name)))].map((family) => ({
  family,
  shades: SHADES.filter(({ name }) => familyOf(name) === family).toSorted(
    (a, b) => lightness(b.value) - lightness(a.value),
  ),
}))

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

const ROLES = Object.entries(tokens.day)
  .filter(([name]) => !NOT_COLOURS.test(name))
  .map(([name, day]) => ({
    name,
    day: plain(day),
    night: plain(night[name] ?? day),
    group: ROLE_GROUP_IDS.find((id) => ROLE_GROUPS[id].test(name)) ?? 'app',
  }))

export const ROLES_BY_GROUP = (['app', 'paints', 'notation', 'keys'] as const).map((group) => ({
  group,
  roles: ROLES.filter((role) => role.group === group),
}))
