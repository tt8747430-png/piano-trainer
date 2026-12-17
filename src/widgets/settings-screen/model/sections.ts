import {
  Bug,
  Plug,
  ChartColumn,
  FileText,
  Languages,
  Flag,
  Database,
  History,
  Info,
  LayoutGrid,
  CircleHelp,
  Moon,
  TriangleAlert,
  MessagesSquare,
  ArrowRightToLine,
  SunMedium,
  ShieldUser,
  ToggleRight,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import type { Paint } from '@/shared/ui'
import { SelectionBarIcon } from '@/shared/ui'
import { type AppPath, type AppPlace, isAt, isAtOrUnder, isUnder, pathTo } from '@/shared/lib'

export interface SettingsPageEntry {
  readonly to:
    | '/settings/general'
    | '/settings/appearance'
    | '/settings/storage'
    | '/settings/connect-piano'
    | '/settings/select-toolbar'
    | '/settings/swipe-actions'
    | '/settings/how-to-use'
    | '/settings/feedback'
    | '/settings/about'
  readonly title:
    | 'pages.general'
    | 'pages.appearance'
    | 'pages.storage'
    | 'pages.connectPiano'
    | 'pages.selectionToolbar'
    | 'pages.swipeActions'
    | 'pages.guide'
    | 'pages.feedback'
    | 'pages.about'
  readonly icon: LucideIcon
  readonly paint: Paint
  readonly under?: readonly AppPlace[]
}

interface SettingsGroupEntry {
  readonly title:
    'groups.general.label' | 'groups.piano.label' | 'groups.library.label' | 'groups.support.label'
  readonly pages: readonly SettingsPageEntry[]
}

export const SETTINGS_GROUPS: readonly SettingsGroupEntry[] = [
  {
    title: 'groups.general.label',
    pages: [
      {
        to: '/settings/general',
        title: 'pages.general',
        icon: SunMedium,
        paint: 'sky',
        under: ['/settings/general'],
      },
      { to: '/settings/appearance', title: 'pages.appearance', icon: Moon, paint: 'lilac' },
      { to: '/settings/storage', title: 'pages.storage', icon: Database, paint: 'grass' },
    ],
  },
  {
    title: 'groups.piano.label',
    pages: [
      {
        to: '/settings/connect-piano',
        title: 'pages.connectPiano',
        icon: Plug,
        paint: 'sky',
        under: ['/settings/connect-piano'],
      },
    ],
  },
  {
    title: 'groups.library.label',
    pages: [
      {
        to: '/settings/select-toolbar',
        title: 'pages.selectionToolbar',
        icon: SelectionBarIcon,
        paint: 'sky',
      },
      {
        to: '/settings/swipe-actions',
        title: 'pages.swipeActions',
        icon: ArrowRightToLine,
        paint: 'sand',
      },
    ],
  },
  {
    title: 'groups.support.label',
    pages: [
      { to: '/settings/how-to-use', title: 'pages.guide', icon: CircleHelp, paint: 'sky' },
      {
        to: '/settings/feedback',
        title: 'pages.feedback',
        icon: TriangleAlert,
        paint: 'lilac',
      },
      {
        to: '/settings/about',
        title: 'pages.about',
        icon: Info,
        paint: 'sand',
        under: ['/legal'],
      },
    ],
  },
]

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
