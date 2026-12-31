import { Compass, GraduationCap, Metronome, Music, type LucideIcon } from 'lucide-react'
import type { AppPlace } from '@/shared/lib'
import type { Combo } from '@piano/ui/lib'

export interface Place {
  readonly to: '/' | '/songs' | '/practice'
  readonly label: 'nav.learn' | 'nav.songs' | 'nav.practice'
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

export const EXPLORE_ICON = Compass
export const EXPLORE_KEY: Combo = { code: 'Digit3', alt: true }

export const PROFILE_KEY: Combo = { code: 'Digit5', alt: true }
export const SIDEBAR_KEY: Combo = { code: 'KeyB', mod: true }
export const SEARCH_KEY: Combo = { code: 'KeyK', mod: true }
export const SETTINGS_KEY: Combo = { code: 'Comma', mod: true }
