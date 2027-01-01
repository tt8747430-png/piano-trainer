import type { LocalText } from '@piano/ui/lib'
import { isRecord, keptText, nameWithin } from '@/shared/lib'
import { isChurchMode, readsAsNumerals, type ChurchMode } from '@piano/music'

export type PersonalProgressionId = `progression-${number}`

export const PROGRESSION_NAME_MAX = 40

const PERSONAL_PROGRESSION = /^progression-[1-9]\d*$/

export const isPersonalProgressionId = (value: unknown): value is PersonalProgressionId =>
  typeof value === 'string' && PERSONAL_PROGRESSION.test(value)

export const personalProgressionId = (number: number): PersonalProgressionId =>
  `progression-${number}`

const SAVED_PROGRESSION = /^mine-([1-9]\d*)$/

export function renameProgression(id: string): string {
  const number = SAVED_PROGRESSION.exec(id)?.[1]
  return number === undefined ? id : personalProgressionId(Number(number))
}

export const keptName = nameWithin(PROGRESSION_NAME_MAX)

export interface PersonalProgression {
  readonly id: PersonalProgressionId
  readonly name: LocalText
  readonly line: string
  readonly minor: boolean
  readonly mode?: ChurchMode
}

export function personalProgression(saved: unknown): PersonalProgression | null {
  if (!isRecord(saved)) return null
  const { id, name, line, minor, mode } = saved
  const kept = keptText(name, keptName)
  if (!isPersonalProgressionId(id) || !kept || !readsAsNumerals(line) || typeof minor !== 'boolean')
    return null
  return { id, name: kept, line, minor, ...(isChurchMode(mode) ? { mode } : {}) }
}
