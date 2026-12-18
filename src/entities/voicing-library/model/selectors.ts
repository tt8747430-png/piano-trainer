import type { VoicingsState } from './store'
import type { SavedVoicing, VoicingCollection } from './types'

export const selectVoicings = (state: VoicingsState): readonly SavedVoicing[] => state.voicings

export const selectVoicing =
  (id: string) =>
  (state: VoicingsState): SavedVoicing | undefined =>
    state.voicings.find((each) => each.id === id)

export const selectVoicingCollections = (state: VoicingsState): readonly VoicingCollection[] =>
  state.collections
