import { isOneOf } from '@piano/ui/lib'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { CUSTOM, runPlaceOf, type TrainerId } from './trainer-view'
import { LADDERS, ladderOf } from './trainers'

type Ladder = keyof typeof LADDERS

const isLevelOf = {
  chords: isOneOf(LADDERS.chords),
  scales: isOneOf(LADDERS.scales),
  intervals: isOneOf(LADDERS.intervals),
  scalesByEar: isOneOf(LADDERS.scalesByEar),
  notes: isOneOf(LADDERS.notes),
  signatures: isOneOf(LADDERS.signatures),
  degrees: isOneOf(LADDERS.degrees),
  roles: isOneOf(LADDERS.roles),
  progressions: isOneOf(LADDERS.progressions),
  cadences: isOneOf(LADDERS.cadences),
  terms: isOneOf(LADDERS.terms),
}

const NAMES: Readonly<Record<Ladder, (level: string, t: TFunction<'quiz'>) => string | null>> = {
  chords: (level, t) => (isLevelOf.chords(level) ? t(`levels.chords.${level}`) : null),
  scales: (level, t) => (isLevelOf.scales(level) ? t(`levels.scales.${level}`) : null),
  intervals: (level, t) => (isLevelOf.intervals(level) ? t(`levels.intervals.${level}`) : null),
  scalesByEar: (level, t) =>
    isLevelOf.scalesByEar(level) ? t(`levels.scalesByEar.${level}`) : null,
  notes: (level, t) => (isLevelOf.notes(level) ? t(`levels.notes.${level}`) : null),
  signatures: (level, t) => (isLevelOf.signatures(level) ? t(`levels.signatures.${level}`) : null),
  degrees: (level, t) => (isLevelOf.degrees(level) ? t(`levels.degrees.${level}`) : null),
  roles: (level, t) => (isLevelOf.roles(level) ? t(`levels.roles.${level}`) : null),
  progressions: (level, t) =>
    isLevelOf.progressions(level) ? t(`levels.progressions.${level}`) : null,
  cadences: (level, t) => (isLevelOf.cadences(level) ? t(`levels.cadences.${level}`) : null),
  terms: (level, t) => (isLevelOf.terms(level) ? t(`levels.terms.${level}`) : null),
}

function useKnownLevelName(): (id: TrainerId, level: string) => string | null {
  const { t } = useTranslation('quiz')
  return (id, level) => (level === CUSTOM ? t('custom') : NAMES[ladderOf(id)](level, t))
}

export function useLevelName(): (id: TrainerId, level: string) => string {
  const known = useKnownLevelName()
  return (id, level) => known(id, level) ?? level
}

export interface RunName {
  readonly trainer: string
  readonly level: string | null
}

export function useRunName(): (key: string) => RunName | null {
  const { t } = useTranslation('quiz')
  const levelName = useKnownLevelName()
  return (key) => {
    const place = runPlaceOf(key)
    if (!place) return null
    return {
      trainer: t(`trainers.${place.trainerId}`),
      level: levelName(place.trainerId, place.level),
    }
  }
}
