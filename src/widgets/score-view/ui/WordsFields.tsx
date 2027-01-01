import { useState } from 'react'
import { Bold, Italic, Strikethrough, Underline } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  type EditorState,
  dynamicCode,
  dynamicsRefused,
  marksForField,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
} from '@/features/edit-score'
import { parseBassFigures, readTypedDynamics, type TextRun, type Tick } from '@piano/music'
import {
  flagsOfLetters,
  runsAfterTyping,
  withLetterFlag,
  type CharacterFlag,
  type Letters,
} from '@piano/music/notation'
import { Button } from '@piano/ui'
import { keepFocus } from '@piano/ui/lib'
import { useMarkDispatch } from '../model/use-mark-dispatch'
import { REFUSED, useFieldText, type Refusal } from '../model/use-field-text'
import { useWriteOnLeave } from '../model/use-write-on-leave'
import { SheetField } from './SheetField'

const placeOf = (state: EditorState) => `${state.layer} ${state.caret}`

function useWritingClose(at: string, write: () => void): () => void {
  const store = useEditorStore()
  const { view } = useScoreEditorContext()
  const closing = useWriteOnLeave(() => {
    if (placeOf(store.getState()) === at) write()
  })
  return () => {
    write()
    closing()
    view.openField(null)
  }
}

const STYLES = [
  { flag: 'bold', icon: Bold, label: 'words.bold', key: 'b' },
  { flag: 'italic', icon: Italic, label: 'words.italic', key: 'i' },
  { flag: 'underline', icon: Underline, label: 'words.underline', key: 'u' },
  { flag: 'strikethrough', icon: Strikethrough, label: 'words.strike', key: undefined },
] as const

type Runs = readonly TextRun[] | undefined

const trimmed = (text: string, runs: Runs): Runs =>
  runsAfterTyping(text.trimStart(), text.trim(), runsAfterTyping(text, text.trimStart(), runs))

export function Field({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const markDispatch = useMarkDispatch()
  const marks = useEditorState((state) => marksForField(state, 'words'))
  const styles = useEditorState((state) => state.draft.styles)
  const at = useEditorState(placeOf)
  const shown = marks?.text ?? ''
  const { text, setText } = useFieldText(shown, at)
  const [typed, setTyped] = useState<{ at: string; text: string; runs: Runs } | null>(null)
  const [chosen, setChosen] = useState<Letters | null>(null)
  const runs = typed?.at === at && typed.text === text ? typed.runs : marks?.textRuns
  const letters =
    chosen && chosen.to > chosen.from && chosen.to <= text.length
      ? chosen
      : { from: 0, to: text.length }
  const on = flagsOfLetters(text, runs, letters, [styles])
  const write = (next: Runs) => {
    const kept = trimmed(text, next)
    setTyped({ at, text: text.trim(), runs: kept })
    markDispatch({ type: 'text', text, runs: kept ?? null })
  }
  const close = useWritingClose(at, () => {
    if (text.trim() !== shown) write(runs)
  })
  const toggle = (flag: CharacterFlag) => {
    if (text.trim() !== '') write(withLetterFlag(text, runs, letters, flag, [styles]))
  }
  return (
    <SheetField
      kind="text"
      anchor={anchor}
      label={t('words.text')}
      hint={t('typedHint.text')}
      text={text}
      onText={(next) => {
        setTyped({ at, text: next, runs: runsAfterTyping(text, next, runs) })
        setText(next)
      }}
      onLetters={setChosen}
      onKey={(event) => {
        const style = STYLES.find(({ key }) => key === event.key.toLowerCase())
        if (!style || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey)
          return false
        toggle(style.flag)
        return true
      }}
      at={at}
      under={!marks?.textBelow}
      maxLength={60}
      onGo={close}
      onClose={close}
    >
      <div
        role="group"
        aria-label={t('words.letters')}
        className="flex gap-1"
        onMouseDown={keepFocus}
      >
        {STYLES.map(({ flag, icon, label }) => (
          <Button
            key={flag}
            tone="ghost"
            icon={icon}
            label={t(label)}
            pressed={on.has(flag)}
            reason={text.trim() === '' ? t('words.typeFirst') : undefined}
            onClick={() => toggle(flag)}
          />
        ))}
      </div>
    </SheetField>
  )
}

export function FiguresField({
  anchor,
  until,
}: {
  anchor: HTMLElement | null
  until: Tick | undefined
}) {
  const { t } = useTranslation('editor')
  const markDispatch = useMarkDispatch()
  const shown = useEditorState((state) => marksForField(state, 'words')?.figures ?? '')
  const at = useEditorState(placeOf)
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const known = text.trim() === shown || !text.trim() || parseBassFigures(text) !== null
  const close = useWritingClose(at, () => {
    if (known && text.trim() !== shown)
      markDispatch({ type: 'figures', text, ...(until === undefined ? {} : { until }) })
  })
  return (
    <SheetField
      kind="figures"
      anchor={anchor}
      label={t('words.figures')}
      text={text}
      onText={setText}
      at={at}
      maxLength={40}
      hint={t('typedHint.figures')}
      error={wrong ? t('typed.notKnown') : undefined}
      onGo={() => (known ? close() : markWrong())}
      onClose={close}
    />
  )
}

export function DynamicField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const { dispatch } = useEditorActions()
  const store = useEditorStore()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(dynamicCode)
  const at = useEditorState(placeOf)
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const write = () => {
    const said = text.trim()
    if (said === shown) return
    const typed = said === '' ? null : readTypedDynamics(said)
    if (said !== '' && !typed) return
    if (store.getState().selection) dispatch({ type: 'dynamics', typed })
    else markDispatch({ type: 'dynamics', typed })
  }
  const close = useWritingClose(at, write)
  const refused = (): Refusal | null => {
    if (text.trim() === shown || !text.trim()) return null
    const typed = readTypedDynamics(text)
    return typed ? dynamicsRefused(store.getState(), typed) : 'notKnown'
  }
  return (
    <SheetField
      kind="dynamic"
      anchor={anchor}
      label={t('words.dynamic')}
      hint={t('typedHint.dynamic')}
      text={text}
      onText={setText}
      at={at}
      maxLength={120}
      error={wrong ? t(REFUSED[wrong]) : undefined}
      onGo={() => {
        const why = refused()
        if (why) markWrong(undefined, why)
        else close()
      }}
      onClose={close}
    />
  )
}
