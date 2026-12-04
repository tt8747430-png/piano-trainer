import { useTranslation } from 'react-i18next'
import { notesOf, type EditorState } from '@/features/score-editor'
import type { NoteMarks } from '@/shared/lib/music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useFieldText } from '../model/use-field-text'
import { SheetField } from './SheetField'

const marksAt = (state: EditorState): NoteMarks | undefined =>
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
