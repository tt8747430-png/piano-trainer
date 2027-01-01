import { useState } from 'react'
import type { EditorState } from '@/features/edit-score'

export const fieldPlace = (state: EditorState) => `${state.layer} ${state.caret}`

export type Refusal =
  | 'notKnown'
  | 'chooseNote'
  | 'barStart'
  | 'heldAcross'
  | 'fewNotes'
  | 'tupletUneven'
  | 'tupletTooShort'
  | 'tupletPastBar'
  | 'tupletDotted'

export const REFUSED = {
  notKnown: 'typed.notKnown',
  chooseNote: 'reason.chooseNote',
  barStart: 'reason.barStart',
  heldAcross: 'reason.heldAcross',
  fewNotes: 'typed.fewNotes',
  tupletUneven: 'typed.tupletUneven',
  tupletTooShort: 'reason.noTuplet',
  tupletPastBar: 'typed.tupletPastBar',
  tupletDotted: 'typed.tupletDotted',
} as const satisfies Readonly<Record<Refusal, string>>

export function useFieldText(shown: string, at: string) {
  const fresh = { at, shown, text: shown, wrong: null }
  const [typed, setTyped] = useState<{
    at: string
    shown: string
    text: string
    wrong: Refusal | null
  }>(fresh)
  const current = typed.at === at && typed.shown === shown
  if (!current) setTyped(fresh)
  const here = current ? typed : fresh
  return {
    text: here.text,
    wrong: here.wrong,
    setText: (text: string, place: { at: string; shown: string } = { at, shown }) =>
      setTyped({ ...place, text, wrong: null }),
    markWrong: (
      typed: { at: string; shown: string; text: string } = here,
      wrong: Refusal = 'notKnown',
    ) => setTyped({ ...typed, wrong }),
  }
}
