import {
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
import { SelectionBarIcon, type Paint } from '@/shared/ui'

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
