import { useTranslation } from 'react-i18next'
import { notesOf, type EditorState } from '@/features/score-editor'
import { DYNAMICS, type Dynamic, type NoteMarks } from '@/shared/lib/music'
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

const dynamicOf = (text: string): Dynamic | undefined => {
  const typed = text.trim().toLowerCase()
  return DYNAMICS.find((dynamic) => dynamic === typed)
}

export function DynamicField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const shown = useEditorState((state) => marksAt(state)?.dynamic ?? '')
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown, at)
  const write = () => {
    const typed = dynamicOf(text)
    if (typed && typed !== shown)
      dispatch({ type: 'mark', mark: { kind: 'dynamic', dynamic: typed } })
    else if (text.trim() === '' && shown !== '')
      dispatch({ type: 'mark', mark: { kind: 'dynamic', dynamic: shown } })
  }
  return (
    <SheetField
      kind="dynamic"
      anchor={anchor}
      label={t('words.dynamic')}
      text={text}
      onText={setText}
      at={at}
      maxLength={8}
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
