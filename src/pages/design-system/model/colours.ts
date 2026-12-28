import { tokens } from '@piano/tokens'

interface Shade {
  readonly name: string
  readonly value: string
}

const SHADES = Object.entries(tokens.palette).map(([name, value]): Shade => ({ name, value }))

const familyOf = (name: string) => name.split('-')[1] ?? name

export const SCALES = [...new Set(SHADES.map(({ name }) => familyOf(name)))].map((family) => ({
  family,
  shades: SHADES.filter(({ name }) => familyOf(name) === family),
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
