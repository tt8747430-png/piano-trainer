import { useState } from 'react'
import { Bold, Italic, Strikethrough, Underline } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  type EditorState,
  dynamicCode,
  lineFits,
  markPlaced,
  marksForField,
  restForField,
  selectionSpan,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import {
  DYNAMICS,
  parseBassFigures,
  parseTypedDynamicLine,
  qualifiesAfter,
  type Dynamic,
  type DynamicQualifier,
  type TextRun,
} from '@piano/music'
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
  const { store, view } = useScoreEditorContext()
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

export function FiguresField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const markDispatch = useMarkDispatch()
  const shown = useEditorState((state) => marksForField(state, 'words')?.figures ?? '')
  const at = useEditorState(placeOf)
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const known = text.trim() === shown || !text.trim() || parseBassFigures(text) !== null
  const close = useWritingClose(at, () => {
    if (known && text.trim() !== shown) markDispatch({ type: 'figures', text })
  })
  return (
    <SheetField
      kind="figures"
      anchor={anchor}
      label={t('words.figures')}
      text={text}
      onText={setText}
      at={at}
      maxLength={20}
      hint={t('typedHint.figures')}
      error={wrong ? t('typed.notKnown') : undefined}
      onGo={() => (known ? close() : markWrong())}
      onClose={close}
    />
  )
}

const TYPED_QUALIFIERS: Readonly<Record<string, DynamicQualifier>> = {
  sub: 'subito',
  'sub.': 'subito',
  subito: 'subito',
  poco: 'poco',
  molto: 'molto',
  più: 'piu',
  piu: 'piu',
  meno: 'meno',
  poss: 'possibile',
  'poss.': 'possibile',
  possibile: 'possibile',
}

interface TypedDynamic {
  readonly dynamic: Dynamic
  readonly qualifier?: DynamicQualifier
  readonly words?: string
}

const dynamicOf = (text: string): TypedDynamic | undefined => {
  const typed = text.trim().split(/\s+/)
  const words = typed.map((word) => word.toLowerCase())
  const at = words.findIndex((word) => DYNAMICS.some((each) => each === word))
  const dynamic = DYNAMICS.find((each) => each === words[at])
  if (!dynamic || at > 1) return undefined
  const before = at === 1 ? TYPED_QUALIFIERS[words[0] ?? ''] : undefined
  if (at === 1 && (!before || qualifiesAfter(before))) return undefined
  const after = before ? undefined : TYPED_QUALIFIERS[words[at + 1] ?? '']
  const qualifier = before ?? (after && qualifiesAfter(after) ? after : undefined)
  const rest = typed.slice(at + 1 + (qualifier && !before ? 1 : 0)).join(' ')
  return {
    dynamic,
    ...(qualifier ? { qualifier } : {}),
    ...(rest ? { words: rest } : {}),
  }
}

export function DynamicField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    store,
  } = useScoreEditorContext()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(dynamicCode)
  const current = useEditorState((state) => marksForField(state, 'dynamic')?.dynamic)
  const qualifier = useEditorState((state) => marksForField(state, 'dynamic')?.dynamicQualifier)
  const at = useEditorState(placeOf)
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)
  const fromSelection = () => {
    const state = store.getState()
    if (!state.selection || state.layer === 'chords') return
    const onRest = restForField(state, 'dynamic') !== null
    dispatch({ type: 'place', tick: selectionSpan(state.selection).from, layer: state.layer })
    const placed = onRest ? null : markPlaced(store.getState())
    if (placed) dispatch(placed)
  }
  const write = () => {
    const typed = text.trim()
    if (typed === shown) return
    if (typed === '') {
      const words = marksForField(store.getState(), 'dynamic')?.dynamicWords
      if (current)
        markDispatch({
          type: 'mark',
          turnsOn: false,
          mark: {
            kind: 'dynamic',
            dynamic: current,
            ...(qualifier ? { qualifier } : {}),
            ...(words ? { words } : {}),
          },
        })
      return
    }
    const line = parseTypedDynamicLine(typed)
    if (line) {
      if (store.getState().selection) dispatch({ type: 'dynamicLine', line })
      else markDispatch({ type: 'dynamicLine', line })
      return
    }
    const single = dynamicOf(typed)
    if (single) {
      fromSelection()
      if (
        single.dynamic !== current ||
        single.qualifier !== qualifier ||
        single.words !== marksForField(store.getState(), 'dynamic')?.dynamicWords
      )
        markDispatch({ type: 'mark', mark: { kind: 'dynamic', ...single } })
    }
  }
  const close = useWritingClose(at, write)
  const refused = (): Refusal | null => {
    if (text.trim() === shown || !text.trim()) return null
    if (parseTypedDynamicLine(text)) return lineFits(store.getState()) ? null : 'chooseNote'
    return dynamicOf(text) ? null : 'notKnown'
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
      maxLength={40}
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
