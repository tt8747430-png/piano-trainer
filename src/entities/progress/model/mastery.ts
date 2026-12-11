import { skillsOfStep, stepIdOf, stepOfSkill, type StepId } from '@/entities/step'
import type { SkillId } from '@/shared/lib/music'
import type { Answer, ProgressState } from './types'

const EVIDENCE_SIZE = 5
const KNOWN_AT = 4

type Rating = 'known' | 'gap' | 'unknown'

export const latestEvidence = (answers: readonly Answer[]): readonly Answer[] =>
  answers.slice(-EVIDENCE_SIZE)

export function rate(answers: readonly Answer[]): Rating {
  const evidence = latestEvidence(answers)
  if (evidence.length === 0) return 'unknown'
  const right = evidence.filter((answer) => answer.correct).length
  return right >= KNOWN_AT && evidence.at(-1)?.correct ? 'known' : 'gap'
}

export function stillToKnow(answers: readonly Answer[]): number {
  const right: Answer = { correct: true, at: new Date(0).toISOString() }
  let more = 0
  while (rate([...answers, ...Array.from({ length: more }, () => right)]) !== 'known') more++
  return more
}

const REVIEW_AFTER_DAYS = 14
const DAY_MS = 24 * 60 * 60 * 1000

export function isDue(answers: readonly Answer[], now: Date): boolean {
  const latest = answers.at(-1)
  if (!latest || rate(answers) !== 'known') return false
  return now.getTime() - Date.parse(latest.at) >= REVIEW_AFTER_DAYS * DAY_MS
}

export const NO_ANSWERS: readonly Answer[] = []

export const ratingOf = (answers: ProgressState['answers'], skill: SkillId): Rating =>
  rate(answers[skill] ?? NO_ANSWERS)

export const knownCount = (skills: readonly SkillId[], answers: ProgressState['answers']): number =>
  skills.filter((skill) => ratingOf(answers, skill) === 'known').length

const allKnown = (state: ProgressState, skills: readonly SkillId[]) =>
  skills.every((skill) => ratingOf(state.answers, skill) === 'known')

export function stepCompletedBy(
  before: ProgressState,
  after: ProgressState,
  skill: SkillId,
): StepId | null {
  const step = stepOfSkill(skill)
  const skills = skillsOfStep(step)
  return allKnown(after, skills) && !allKnown(before, skills) ? stepIdOf(step) : null
}
