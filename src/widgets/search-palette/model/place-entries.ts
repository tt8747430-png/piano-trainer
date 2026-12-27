import type { Tile } from '@piano/ui/music'
import { Award, Bell, Flame, History, LogIn, Trophy, UserRound } from 'lucide-react'
import type { SettingText } from '@/features/find-settings'
import { TRAINER_IDS, type TrainerId } from '@/features/trainer'
import type { IndexEntry } from './index-entries'

export interface ProfilePlace {
  readonly to:
    | '/profile'
    | '/profile/streak'
    | '/profile/history'
    | '/profile/achievements'
    | '/profile/badges'
    | '/profile/notifications'
    | '/account/sign-in'
  readonly title: SettingText
  readonly tile: Tile
  readonly guest?: true
}

const PROFILE_PLACES: readonly ProfilePlace[] = [
  { to: '/profile', title: 'account:profile.title', tile: { icon: UserRound, paint: 'yellow' } },
  {
    to: '/profile/streak',
    title: 'account:profile.streakPage.title',
    tile: { icon: Flame, paint: 'yellow' },
  },
  {
    to: '/profile/history',
    title: 'account:profile.history.title',
    tile: { icon: History, paint: 'sky' },
  },
  {
    to: '/profile/achievements',
    title: 'account:profile.achievements.title',
    tile: { icon: Trophy, paint: 'grass' },
  },
  {
    to: '/profile/badges',
    title: 'account:profile.badges.title',
    tile: { icon: Award, paint: 'lilac' },
  },
  {
    to: '/profile/notifications',
    title: 'account:profile.notifications.title',
    tile: { icon: Bell, paint: 'plain' },
  },
  {
    to: '/account/sign-in',
    title: 'account:profile.signIn',
    tile: { icon: LogIn, paint: 'sand' },
    guest: true,
  },
]

export interface Said {
  readonly title: string
  readonly names: readonly string[]
}

export interface PlaceNames {
  readonly profile: string
  readonly setting: (text: SettingText) => Said
}

export interface DrillNames {
  readonly drill: (id: TrainerId) => Said & { readonly about: string }
  readonly earTraining: readonly string[]
}

export const profileEntries = (signedIn: boolean, names: PlaceNames): readonly IndexEntry[] =>
  PROFILE_PLACES.filter((place) => !(signedIn && place.guest)).map((place) => {
    const { title, names: words } = names.setting(place.title)
    return {
      id: `profile:${place.to}`,
      kind: 'profile',
      title,
      ...(title === names.profile ? {} : { detail: names.profile }),
      detailShownOnly: true,
      words,
      target: { opens: 'place', place },
    }
  })

const BY_EAR: ReadonlySet<TrainerId> = new Set([
  'chords',
  'intervals',
  'scales-by-ear',
  'progressions-by-ear',
  'cadences',
  'chord-role',
])

export const drillEntries = (names: DrillNames): readonly IndexEntry[] =>
  TRAINER_IDS.map((id) => {
    const { title, names: words, about } = names.drill(id)
    return {
      id: `drills:${id}`,
      kind: 'drills',
      title,
      detail: about,
      detailShownOnly: true,
      words: BY_EAR.has(id) ? [...words, ...names.earTraining] : words,
      target: { opens: 'drill', drill: id },
    }
  })
