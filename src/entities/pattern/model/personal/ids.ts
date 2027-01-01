import { nameWithin } from '@/shared/lib'

export type PersonalPatternId = `pattern-${number}`

export const PATTERN_NAME_MAX = 40

const PERSONAL_PATTERN = /^pattern-[1-9]\d*$/

export const isPersonalPatternId = (value: unknown): value is PersonalPatternId =>
  typeof value === 'string' && PERSONAL_PATTERN.test(value)

export const personalPatternId = (number: number): PersonalPatternId => `pattern-${number}`

const SAVED_PATTERN = /^my-([1-9]\d*)$/

export function renamePattern(id: string): string {
  const number = SAVED_PATTERN.exec(id)?.[1]
  return number === undefined ? id : personalPatternId(Number(number))
}

export const keptName = nameWithin(PATTERN_NAME_MAX)
