import { CHURCH_MODES, type ChurchMode } from '@/shared/lib/music'

export const PRACTICE_KINDS = ['exercises', 'progressions'] as const
export type PracticeKind = (typeof PRACTICE_KINDS)[number]

export type OwnProgressionId = `mine-${number}`

export const OWN_PROGRESSION_NAME_MAX = 40

export interface OwnProgression {
  readonly id: OwnProgressionId
  readonly name: string
  readonly line: string
  readonly minor: boolean
  readonly mode?: ChurchMode
}

const OWN_ID = /^mine-[1-9]\d*$/

export const isOwnProgressionId = (value: unknown): value is OwnProgressionId =>
  typeof value === 'string' && OWN_ID.test(value)

export const ownProgressionId = (number: number): OwnProgressionId => `mine-${number}`

export const ownProgressionNumber = (id: OwnProgressionId): number =>
  Number(id.slice('mine-'.length))

export function ownProgressionName(name: string): string | null {
  const kept = name.trim()
  return kept.length > 0 && kept.length <= OWN_PROGRESSION_NAME_MAX ? kept : null
}

export const isChurchMode = (value: unknown): value is ChurchMode =>
  CHURCH_MODES.some((mode) => mode === value)
