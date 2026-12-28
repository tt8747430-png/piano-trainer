import { useCallback, useEffect, useRef } from 'react'
import { useSettingsStoreApi } from '@/entities/settings'
import {
  arrangeDraft,
  type CommandId,
  type EditorAction,
  type ScoreEditorValue,
} from '@/features/edit-score'
import { audibleHands, beatGroupSounds, chordSounds } from '@/shared/lib/schedule'
import { usePlay } from '@/shared/lib/services'
import { heardEdit, heardLevel } from './heard-edit'

export function useHeardEdits(store: ScoreEditorValue['store'], playingNow: boolean) {
  const settings = useSettingsStoreApi()
  const sound = usePlay()
  const hearing = useRef({ playing: false })
  useEffect(() => {
    hearing.current = { playing: playingNow }
  }, [playingNow])
  const dispatch = useCallback(
    (action: EditorAction, command?: CommandId) => {
      const before = store.getState()
      store.dispatch(action, command)
      const { hearNotes, hearChord, hearFixed } = settings.getState().scoreView
      if (hearing.current.playing || !hearNotes) return
      const after = store.getState()
      const keys = heardEdit(action, before, after, hearChord)
      if (keys.length > 0)
        sound(chordSounds(keys, { arpeggio: false, level: hearFixed ? 1 : heardLevel(after) }))
    },
    [store, sound, settings],
  )
  const scrub = (direction: -1 | 1) => {
    if (hearing.current.playing) return
    const { draft, caret, layer } = store.getState()
    const arranged = arrangeDraft(draft)
    const groups = arranged.beatGroups
    const index =
      direction > 0
        ? groups.findIndex((group) => group.tick > caret)
        : groups.findLastIndex((group) => group.tick < caret)
    const group = groups[index]
    if (!group) return
    store.dispatch({ type: 'place', tick: group.tick, layer })
    sound(beatGroupSounds(arranged, index, { tempo: draft.tempo, hands: audibleHands('both') }))
  }

  return { dispatch, scrub }
}
