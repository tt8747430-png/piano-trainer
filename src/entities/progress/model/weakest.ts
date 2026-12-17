import { isSkillId, type SkillId } from '@/shared/lib/music'
import { latestEvidence } from './mastery'
import type { ProgressState } from './types'

export const WEAK_AFTER = 3

export interface WeakSkill {
  readonly skill: SkillId
  readonly latest: readonly boolean[]
  readonly missed: number
  readonly score: number
}

function weighed(skill: SkillId, latest: readonly boolean[]): WeakSkill {
  const places = latest.map((_, index) => index + 1)
  const whole = places.reduce((sum, place) => sum + place, 0)
  const misses = places.filter((_, index) => !latest[index])
  return {
    skill,
    latest,
    missed: misses.length,
    score: misses.reduce((sum, place) => sum + place, 0) / whole,
  }
}

const weaker = (a: WeakSkill, b: WeakSkill): number =>
  b.score - a.score || b.missed - a.missed || (a.skill < b.skill ? -1 : a.skill > b.skill ? 1 : 0)

export function weakestSkills(answers: ProgressState['answers']): WeakSkill[] {
  return Object.entries(answers)
    .flatMap(([skill, given]) =>
      isSkillId(skill) && given
        ? [
            weighed(
              skill,
              latestEvidence(given).map((answer) => answer.correct),
            ),
          ]
        : [],
    )
    .filter((weak) => weak.latest.length >= WEAK_AFTER && weak.missed > 0)
    .sort(weaker)
}
