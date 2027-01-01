import { keepFocus } from '@piano/ui/lib'
import { Button } from '@piano/ui'
import { ChevronLeft, ChevronRight, Minus, Parentheses } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import {
  fingeredAt,
  notesOf,
  startNear,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
} from '@/features/edit-score'
import { fingeringText, readFingerings } from '@piano/music'
import { useFieldText } from '../model/use-field-text'
import { typedStops } from '../model/typed-stops'
import { useWriteOnLeave } from '../model/use-write-on-leave'
import { useFieldDocked } from './field-docked'
import { SheetField } from './SheetField'

const typedFingers = (text: string) => text.replace(/[^1-5 ,()[\]-]/g, '')

export function FingeringField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const store = useEditorStore()
  const { dispatch } = useEditorActions()
  const { view } = useScoreEditorContext()
  const docked = useFieldDocked()
  const notes = useEditorState(useShallow(fingeredAt))
  const at = useEditorState((state) => `${state.layer} ${state.caret} ${state.chordNote}`)
  const under = useEditorState((state) => state.layer === 'lh')
  const shown = notes
    .flatMap((n) => (n.finger === undefined ? [] : [fingeringText(n.finger, n.marks)]))
    .join(' ')
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)

  const write = (typed = text): boolean => {
    const fingers = readFingerings(typed, notes.length)
    if (!fingers) return false
    if (fingers.map(({ finger, marks }) => fingeringText(finger, marks)).join(' ') !== shown)
      dispatch({ type: 'fingers', fingers })
    return true
  }
  const go = (direction: -1 | 1, typed = text) => {
    if (!write(typed)) {
      markWrong()
      return
    }
    const { draft, layer, caret } = store.getState()
    if (layer === 'chords') return
    const next = startNear(notesOf(draft, layer), caret, direction)
    if (next !== null) dispatch({ type: 'place', tick: next, layer })
  }
  const separates = (typed: string) => {
    const { length = 0 } = readFingerings(typed, notes.length) ?? []
    return length > 0 && length < notes.length
  }
  const onKey = ({ key, shiftKey }: KeyboardEvent): boolean => {
    if (key !== ' ' || separates(text)) return false
    go(shiftKey ? -1 : 1)
    return true
  }
  const onText = (next: string) => {
    const [ended] = typedStops(text, next, ' ')?.entries ?? []
    if (ended && !separates(ended.text)) go(1, ended.text)
    else setText(typedFingers(next))
  }
  const closing = useWriteOnLeave(() => {
    const { layer, caret, chordNote } = store.getState()
    if (`${layer} ${caret} ${chordNote}` === at) write()
  })
  return (
    <SheetField
      kind="fingering"
      anchor={anchor}
      under={under}
      label={t('fingering')}
      text={text}
      onText={onText}
      at={at}
      error={
        wrong
          ? t(readFingerings(text, Infinity) === null ? 'fingersUnread' : 'tooManyFingers')
          : undefined
      }
      onGo={go}
      onKey={onKey}
      onClose={() => {
        if (!write() && !wrong) markWrong()
        else {
          closing()
          view.openField(null)
        }
      }}
      beside={
        docked ? (
          <>
            <Button
              tone="ghost"
              icon={Minus}
              label={t('fingerSubstitution')}
              reason={/(^|[^-])[1-5]$/.test(text) ? undefined : t('fingerFirst')}
              onClick={() => setText(`${text}-`)}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={Parentheses}
              label={t('fingerAlternative')}
              reason={/(^|[^(])[1-5]$/.test(text) ? undefined : t('fingerFirst')}
              onClick={() => setText(`${text}(`)}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={ChevronLeft}
              label={t('back')}
              onClick={() => go(-1)}
              onMouseDown={keepFocus}
            />
            <Button
              tone="ghost"
              icon={ChevronRight}
              label={t('on')}
              onClick={() => go(1)}
              onMouseDown={keepFocus}
            />
          </>
        ) : undefined
      }
    />
  )
}
