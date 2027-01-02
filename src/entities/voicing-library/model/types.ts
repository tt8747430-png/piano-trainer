import type { SavedCollection } from '@/entities/library/@x/voicing-library'
import type { Midi, PitchClass } from '@piano/music'

export interface SavedVoicing {
  readonly id: string
  readonly name: string
  readonly keys: readonly Midi[]
  readonly root: PitchClass
  readonly tags: readonly string[]
}

export type VoicingCollection = SavedCollection<'voicings'>

export interface VoicingSection {
  readonly collection: VoicingCollection | null
  readonly voicings: readonly SavedVoicing[]
}

export const VOICING_NAME_MAX = 60
export const VOICING_LABEL_MAX = 40

export const keptName = (name: string, most: number): string | null => {
  const kept = name.trim().replace(/\s+/g, ' ').slice(0, most)
  return kept === '' ? null : kept
}
