import type { Midi, PitchClass } from '@/shared/lib/music'

export interface SavedVoicing {
  readonly id: string
  readonly name: string
  readonly keys: readonly Midi[]
  readonly root: PitchClass
  readonly folder: string | null
  readonly tags: readonly string[]
}

export interface VoicingSection {
  readonly folder: string | null
  readonly voicings: readonly SavedVoicing[]
}

export const NAME_MOST = 60
export const LABEL_MOST = 40

export const keptName = (name: string, most: number): string | null => {
  const kept = name.trim().replace(/\s+/g, ' ').slice(0, most)
  return kept === '' ? null : kept
}
