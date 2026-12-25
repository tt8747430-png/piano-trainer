import type { KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  fingeredAt,
  notesOf,
  startNear,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import { FINGERS, type Finger } from '@/shared/lib/music'
import { useFieldText } from '../model/use-field-text'
import { SheetField } from './SheetField'

const typedFingers = (text: string) => text.replace(/[^1-5 -]/g, '')

const fingerOf = (typed: string | undefined): Finger | null =>
  FINGERS.find((finger) => String(finger) === typed) ?? null

function fingersOf(text: string): { fingers: Finger[]; swaps: (Finger | null)[] } {
  const fingers: Finger[] = []
  const swaps: (Finger | null)[] = []
  for (const [, first, second] of text.matchAll(/([1-5])(?:-([1-5]))?/g)) {
    const finger = fingerOf(first)
    if (finger === null) continue
    fingers.push(finger)
    swaps.push(fingerOf(second))
  }
  return { fingers, swaps }
}

const fingerText = (finger: Finger, swap: Finger | undefined) =>
  swap === undefined ? String(finger) : `${finger}-${swap}`

export function FingeringField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    store,
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const notes = useEditorState(useShallow(fingeredAt))
  const at = useEditorState((state) => `${state.layer} ${state.caret} ${state.chordNote}`)
  const under = useEditorState((state) => state.layer === 'lh')
  const shown = notes
    .flatMap((n) => (n.finger === undefined ? [] : [fingerText(n.finger, n.marks?.fingerTo)]))
    .join(' ')
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)

  const write = (): boolean => {
    const { fingers, swaps } = fingersOf(text)
    if (fingers.map((finger, at) => fingerText(finger, swaps[at] ?? undefined)).join(' ') === shown)
      return true
    if (fingers.length > notes.length) return false
    dispatch({ type: 'fingers', fingers, swaps })
    return true
  }
  const go = (direction: -1 | 1) => {
    if (!write()) {
      markWrong()
      return
    }
    const { draft, layer, caret } = store.getState()
    if (layer === 'chords') return
    const next = startNear(notesOf(draft, layer), caret, direction)
    if (next !== null) dispatch({ type: 'place', tick: next, layer })
  }
  const onKey = ({ key, shiftKey }: KeyboardEvent<HTMLInputElement>): boolean => {
    const typed = fingersOf(text).fingers.length
    if (key !== ' ' || (typed > 0 && typed < notes.length)) return false
    go(shiftKey ? -1 : 1)
    return true
  }
  return (
    <SheetField
      kind="fingering"
      anchor={anchor}
      under={under}
      label={t('fingering')}
      text={text}
      onText={(next) => setText(typedFingers(next))}
      at={at}
      error={wrong ? t('tooManyFingers') : undefined}
      onGo={go}
      onKey={onKey}
      onClose={() => {
        if (!write() && !wrong) markWrong()
        else view.openField(null)
      }}
    />
  )
}
