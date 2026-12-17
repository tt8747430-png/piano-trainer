import type { VoicingsState } from './store'
import type { SavedVoicing } from './types'

export const selectVoicings = (state: VoicingsState): readonly SavedVoicing[] => state.voicings

export const selectVoicing =
  (id: string) =>
  (state: VoicingsState): SavedVoicing | undefined =>
    state.voicings.find((each) => each.id === id)
