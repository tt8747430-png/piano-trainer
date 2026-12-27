import { SelectionBarIcon } from '@piano/ui/music'
import {
  Lock,
  Plug,
  Database,
  Info,
  CircleHelp,
  Moon,
  TriangleAlert,
  ArrowRightToLine,
  SunMedium,
  type LucideIcon,
} from 'lucide-react'
import type { AppPlace } from '@/shared/lib'
import { type Paint } from '@piano/ui'

export interface SettingsPageEntry {
  readonly to:
    | '/settings/general'
    | '/settings/appearance'
    | '/settings/storage'
    | '/settings/privacy'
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
    | 'pages.privacy'
    | 'pages.keyboards'
    | 'pages.selectionToolbar'
    | 'pages.swipeActions'
    | 'pages.guide'
    | 'pages.feedback'
    | 'pages.about'
  readonly icon: LucideIcon
  readonly paint: Paint
  readonly touchOnly?: true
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
      { to: '/settings/privacy', title: 'pages.privacy', icon: Lock, paint: 'sand' },
    ],
  },
  {
    title: 'groups.piano.label',
    pages: [
      {
        to: '/settings/connect-piano',
        title: 'pages.keyboards',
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
        touchOnly: true,
      },
      {
        to: '/settings/swipe-actions',
        title: 'pages.swipeActions',
        icon: ArrowRightToLine,
        paint: 'sand',
        touchOnly: true,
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

export const settingsGroupsFor = (touch: boolean): readonly SettingsGroupEntry[] =>
  SETTINGS_GROUPS.map((group) => ({
    ...group,
    pages: group.pages.filter((page) => touch || !page.touchOnly),
  })).filter((group) => group.pages.length > 0)
