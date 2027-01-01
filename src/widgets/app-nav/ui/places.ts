import {
  Compass,
  GraduationCap,
  Metronome,
  Music,
  Settings,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import type { AppPlace } from '@/shared/lib'
import type { Combo } from '@piano/ui/lib'

export interface Place {
  readonly to: '/' | '/songs' | '/practice' | '/profile' | '/settings'
  readonly search?: { readonly view: 'explore' }
  readonly label:
    'nav.learn' | 'nav.songs' | 'nav.explore' | 'nav.practice' | 'nav.profile' | 'nav.settings'
  readonly icon: LucideIcon
  readonly also: readonly AppPlace[]
  readonly key: Combo
}

export const LEARN: Place = {
  to: '/',
  label: 'nav.learn',
  icon: GraduationCap,
  also: ['/lessons', '/courses', '/levels', '/glossary'],
  key: { code: 'Digit1', alt: true },
}

export const SONGS: Place = {
  to: '/songs',
  label: 'nav.songs',
  icon: Music,
  also: [],
  key: { code: 'Digit2', alt: true },
}

export const EXPLORE: Place = {
  to: '/songs',
  search: { view: 'explore' },
  label: 'nav.explore',
  icon: Compass,
  also: [],
  key: { code: 'Digit3', alt: true },
}

export const PRACTICE: Place = {
  to: '/practice',
  label: 'nav.practice',
  icon: Metronome,
  also: [
    '/play/exercise',
    '/play/progression',
    '/play/jam',
    '/play/chromatic',
    '/play/walk',
    '/check',
  ],
  key: { code: 'Digit4', alt: true },
}

export const PROFILE: Place = {
  to: '/profile',
  label: 'nav.profile',
  icon: UserRound,
  also: [],
  key: { code: 'Digit5', alt: true },
}

export const SETTINGS: Place = {
  to: '/settings',
  label: 'nav.settings',
  icon: Settings,
  also: [],
  key: { code: 'Comma', mod: true },
}

export const PLACES: readonly Place[] = [LEARN, SONGS, EXPLORE, PRACTICE]

export const SIDEBAR_KEY: Combo = { code: 'KeyB', mod: true }
export const SEARCH_KEY: Combo = { code: 'KeyK', mod: true }
