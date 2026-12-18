import type { LocalText } from '@/shared/i18n'
import { isRecord } from '@/shared/lib'
import { CHURCH_MODES, readsAsNumerals, type ChurchMode } from '@/shared/lib/music'

export type PersonalProgressionId = `progression-${number}`

export const PROGRESSION_NAME_MAX = 40

const PERSONAL_PROGRESSION = /^progression-[1-9]\d*$/

export const isPersonalProgressionId = (value: unknown): value is PersonalProgressionId =>
  typeof value === 'string' && PERSONAL_PROGRESSION.test(value)

export const personalProgressionId = (number: number): PersonalProgressionId =>
  `progression-${number}`

export const personalProgressionNumber = (id: PersonalProgressionId): number =>
  Number(id.slice(id.indexOf('-') + 1))

const SAVED_PROGRESSION = /^mine-([1-9]\d*)$/

export function renameProgression(id: string): string {
  const number = SAVED_PROGRESSION.exec(id)?.[1]
  return number === undefined ? id : personalProgressionId(Number(number))
}

export function keptName(text: string): string | null {
  const name = text.trim()
  return name.length > 0 && name.length <= PROGRESSION_NAME_MAX ? name : null
}

export function keptText(value: unknown): LocalText | null {
  if (!isRecord(value)) return null
  const en = typeof value['en'] === 'string' ? keptName(value['en']) : null
  const ru = typeof value['ru'] === 'string' ? keptName(value['ru']) : null
  return en === null || ru === null ? null : { en, ru }
}

export const isChurchMode = (value: unknown): value is ChurchMode =>
  CHURCH_MODES.some((mode) => mode === value)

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
  const kept = keptText(name)
  if (!isPersonalProgressionId(id) || !kept || !readsAsNumerals(line) || typeof minor !== 'boolean')
    return null
  return { id, name: kept, line, minor, ...(isChurchMode(mode) ? { mode } : {}) }
}
