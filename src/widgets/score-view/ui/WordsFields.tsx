import { useTranslation } from 'react-i18next'
import {
  type EditorState,
  dynamicCode,
  hairpinAt,
  lineEnds,
  markPlaced,
  marksForField,
  selectionSpan,
  useEditorState,
  useScoreEditorContext,
} from '@/features/edit-score'
import {
  DYNAMICS,
  parseTypedDynamicLine,
  qualifiesAfter,
  type Dynamic,
  type DynamicQualifier,
  type TypedDynamicLine,
} from '@piano/music'
import { added, useMarkDispatch } from '../model/use-mark-dispatch'
import { useFieldText } from '../model/use-field-text'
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

export function Field({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const markDispatch = useMarkDispatch()
  const shown = useEditorState((state) => marksForField(state)?.text ?? '')
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown, at)
  const close = useWritingClose(at, () => {
    if (text.trim() !== shown) markDispatch({ type: 'text', text })
  })
  return (
    <SheetField
      kind="text"
      anchor={anchor}
      label={t('words.text')}
      hint={t('typedHint.text')}
      text={text}
      onText={setText}
      at={at}
      maxLength={60}
      onGo={close}
      onClose={close}
    />
  )
}

export function FiguresField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const markDispatch = useMarkDispatch()
  const shown = useEditorState((state) => marksForField(state)?.figures ?? '')
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown, at)
  const close = useWritingClose(at, () => {
    if (text.trim() !== shown) markDispatch({ type: 'figures', text })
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
      onGo={close}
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

const LINE_OF = { cresc: 'cresc', dim: 'dim', messa: 'messa', messaDown: 'messaDown' } as const
const HAIRPIN_AT = { cresc: 'cresc', dim: 'dim', messa: 'cresc', messaDown: 'dim' } as const

const hasDynamic = (state: EditorState, dynamic: Dynamic) => {
  const marks = marksForField(state)
  return marks?.dynamic === dynamic && marks.dynamicQualifier === undefined
}

export function DynamicField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    store,
  } = useScoreEditorContext()
  const markDispatch = useMarkDispatch()
  const shown = useEditorState(dynamicCode)
  const current = useEditorState((state) => marksForField(state)?.dynamic)
  const qualifier = useEditorState((state) => marksForField(state)?.dynamicQualifier)
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown, at)
  const fromSelection = () => {
    const state = store.getState()
    if (!state.selection || state.layer === 'chords') return false
    dispatch({ type: 'place', tick: selectionSpan(state.selection).from, layer: state.layer })
    const placed = markPlaced(store.getState())
    if (placed) dispatch(placed)
    return true
  }
  const writeLine = (line: TypedDynamicLine) => {
    const chosen = store.getState().selection !== null
    const spanned = chosen ? lineEnds(store.getState()) : null
    if (chosen) dispatch(added({ type: 'line', line: LINE_OF[line.hairpin] }))
    const layer = store.getState().layer
    if (spanned && layer !== 'chords') dispatch({ type: 'place', tick: spanned.first, layer })
    else {
      const placed = markPlaced(store.getState())
      if (placed) dispatch(placed)
    }
    if (line.from && !hasDynamic(store.getState(), line.from))
      dispatch({ type: 'mark', mark: { kind: 'dynamic', dynamic: line.from } })
    if (!chosen && hairpinAt(store.getState()) !== HAIRPIN_AT[line.hairpin])
      dispatch(added({ type: 'line', line: LINE_OF[line.hairpin] }))
    const ends = spanned ?? lineEnds(store.getState())
    const state = store.getState()
    if (!line.to || !ends || ends.last === ends.first || state.layer === 'chords') return
    dispatch({ type: 'place', tick: ends.last, layer: state.layer })
    if (!hasDynamic(store.getState(), line.to))
      dispatch({ type: 'mark', mark: { kind: 'dynamic', dynamic: line.to } })
  }
  const write = () => {
    const typed = text.trim()
    if (typed === shown) return
    if (typed === '') {
      const words = marksForField(store.getState())?.dynamicWords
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
      writeLine(line)
      return
    }
    const single = dynamicOf(typed)
    if (single) {
      fromSelection()
      if (
        single.dynamic !== current ||
        single.qualifier !== qualifier ||
        single.words !== marksForField(store.getState())?.dynamicWords
      )
        markDispatch({ type: 'mark', mark: { kind: 'dynamic', ...single } })
    }
  }
  const close = useWritingClose(at, write)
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
      onGo={close}
      onClose={close}
    />
  )
}
