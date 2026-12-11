import { useTranslation } from 'react-i18next'
import { notesOf, type EditorState } from '@/features/score-editor'
import {
  DYNAMICS,
  qualifiedDynamic,
  qualifiesAfter,
  type Dynamic,
  type DynamicQualifier,
  type NoteMarks,
} from '@/shared/lib/music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useFieldText } from '../model/use-field-text'
import { SheetField } from './SheetField'

export const marksAt = (state: EditorState): NoteMarks | undefined =>
  state.layer === 'chords'
    ? undefined
    : notesOf(state.draft, state.layer).find((n) => n.startTick === state.caret)?.marks

const placeOf = (state: EditorState) => `${state.layer} ${state.caret}`

export function TextField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const shown = useEditorState((state) => marksAt(state)?.text ?? '')
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown, at)
  const write = () => {
    if (text.trim() !== shown) dispatch({ type: 'text', text })
  }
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
      onGo={write}
      onClose={() => {
        write()
        view.openField(null)
      }}
    />
  )
}

export function FiguresField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const shown = useEditorState((state) => marksAt(state)?.figures ?? '')
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown, at)
  const write = () => {
    if (text.trim() !== shown) dispatch({ type: 'figures', text })
  }
  return (
    <SheetField
      kind="figures"
      anchor={anchor}
      label={t('words.figures')}
      text={text}
      onText={setText}
      at={at}
      maxLength={20}
      onGo={write}
      onClose={() => {
        write()
        view.openField(null)
      }}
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
}

const dynamicOf = (text: string): TypedDynamic | undefined => {
  const words = text.trim().toLowerCase().split(/\s+/)
  if (words.length > 2) return undefined
  const at = words.findIndex((word) => DYNAMICS.some((each) => each === word))
  const dynamic = DYNAMICS.find((each) => each === words[at])
  if (!dynamic) return undefined
  if (words.length === 1) return { dynamic }
  const qualifier = TYPED_QUALIFIERS[words[1 - at] ?? '']
  return qualifier && qualifiesAfter(qualifier) === (at === 0) ? { dynamic, qualifier } : undefined
}

export function DynamicField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const shown = useEditorState((state) => {
    const marks = marksAt(state)
    return marks?.dynamic ? qualifiedDynamic(marks.dynamic, marks.dynamicQualifier) : ''
  })
  const current = useEditorState((state) => marksAt(state)?.dynamic)
  const qualifier = useEditorState((state) => marksAt(state)?.dynamicQualifier)
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown, at)
  const write = () => {
    const typed = dynamicOf(text)
    if (typed && qualifiedDynamic(typed.dynamic, typed.qualifier) !== shown)
      dispatch({ type: 'mark', mark: { kind: 'dynamic', ...typed } })
    else if (text.trim() === '' && current)
      dispatch({
        type: 'mark',
        mark: { kind: 'dynamic', dynamic: current, ...(qualifier ? { qualifier } : {}) },
      })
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
      maxLength={16}
      onGo={() => {
        write()
        view.openField(null)
      }}
      onClose={() => {
        write()
        view.openField(null)
      }}
    />
  )
}
