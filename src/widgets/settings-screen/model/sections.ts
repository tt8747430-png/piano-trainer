import {
  Bug,
  ChartColumn,
  FileText,
  Languages,
  Flag,
  History,
  LayoutGrid,
  MessagesSquare,
  ShieldUser,
  ToggleRight,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import { SETTINGS_GROUPS, type SettingsPageEntry } from '@/features/find-settings'
import type { Paint } from '@/shared/ui'
import { type AppPath, isAt, isAtOrUnder, isUnder, pathTo } from '@/shared/lib'

export const ADMIN_SECTIONS = [
  'overview',
  'accounts',
  'groups',
  'flags',
  'reports',
  'feedback',
  'errors',
  'activity',
  'drafts',
  'texts',
  'components',
] as const
export type AdminSection = (typeof ADMIN_SECTIONS)[number]

export const isAdminSection = (value: string): value is AdminSection =>
  ADMIN_SECTIONS.some((section) => section === value)

export const ADMIN_PICTURES: Readonly<Record<AdminSection, { icon: LucideIcon; paint: Paint }>> = {
  overview: { icon: ChartColumn, paint: 'sky' },
  accounts: { icon: UsersRound, paint: 'grass' },
  groups: { icon: UsersRound, paint: 'yellow' },
  flags: { icon: ToggleRight, paint: 'lilac' },
  reports: { icon: Flag, paint: 'sand' },
  feedback: { icon: MessagesSquare, paint: 'sky' },
  errors: { icon: Bug, paint: 'sand' },
  activity: { icon: History, paint: 'grass' },
  drafts: { icon: FileText, paint: 'yellow' },
  texts: { icon: Languages, paint: 'grass' },
  components: { icon: LayoutGrid, paint: 'lilac' },
}

export const ADMIN_ENTRY = { icon: ShieldUser, paint: 'lilac' } as const satisfies {
  icon: LucideIcon
  paint: Paint
}

export type SettingsPlace =
  | { readonly kind: 'page'; readonly to: SettingsPageEntry['to'] }
  | { readonly kind: 'account' }
  | { readonly kind: 'admin'; readonly section: AdminSection | null }

const SETTINGS: AppPath = '/settings'
const ADMIN: AppPath = '/admin'
const ADMIN_GROUPS = pathTo('/admin/$section', { section: 'groups' satisfies AdminSection })

const isAtSlashed = (path: string, at: AppPath) => path === at || path === `${at}/`

export const settingsPageAt = (path: string): string =>
  isAt(path, SETTINGS) ? '/settings/general' : path

export function settingsPlaceOf(path: string): SettingsPlace | null {
  if (isAtOrUnder(path, '/settings/account') || isAt(path, '/settings/privacy'))
    return { kind: 'account' }
  if (isAtSlashed(path, ADMIN)) return { kind: 'admin', section: null }
  if (isUnder(path, ADMIN)) {
    const section = path.slice(`${ADMIN}/`.length).split('/')[0] ?? ''
    return isAdminSection(section) ? { kind: 'admin', section } : null
  }
  for (const group of SETTINGS_GROUPS)
    for (const page of group.pages)
      if (path === page.to || page.under?.some((place) => isUnder(path, place)))
        return { kind: 'page', to: page.to }
  return null
}

export function settingsParentOf(
  path: string,
): '/settings/account' | '/settings/connect-piano' | '/settings/general' | '/admin/groups' | null {
  if (isUnder(path, '/settings/account') || isAt(path, '/settings/privacy'))
    return '/settings/account'
  if (isUnder(path, '/settings/connect-piano')) return '/settings/connect-piano'
  if (isUnder(path, '/settings/general')) return '/settings/general'
  if (path.startsWith(`${ADMIN_GROUPS}/`)) return '/admin/groups'
  return null
}

export function opensInDialog(path: string): boolean {
  if (isAtSlashed(path, SETTINGS)) return true
  if (isUnder(path, '/legal') || path.startsWith(`${ADMIN}/texts/`)) return false
  return settingsPlaceOf(path) !== null
}
