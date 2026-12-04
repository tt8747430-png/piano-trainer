import type { SkillId } from '@/shared/lib/music'
import type { Asks } from '../draw'
import type { Question } from '../round-machine'

export const scripted =
  (...values: number[]) =>
  () => {
    const value = values.shift() ?? 0
    values.push(value)
    return value
  }

export const skillAsks = (
  skills: SkillId[],
  extra: Partial<Omit<Extract<Asks, { kind: 'skills' }>, 'kind' | 'skills'>> = {},
): Asks => ({ kind: 'skills', skills, ...extra })

export const skillAsked = (question: Question): SkillId | undefined =>
  'skill' in question ? question.skill : undefined
