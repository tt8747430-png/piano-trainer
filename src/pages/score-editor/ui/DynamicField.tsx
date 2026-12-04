import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { notesOf, type EditorAction, type EditorState } from '@/features/score-editor'
import { DYNAMICS, type Dynamic } from '@/shared/lib/music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useFieldText } from '../model/use-field-text'
import { SheetField } from './SheetField'

const dynamicAt = (state: EditorState): Dynamic | undefined =>
  state.layer === 'chords'
    ? undefined
    : notesOf(state.draft, state.layer).find((n) => n.startTick === state.caret)?.marks?.dynamic

const placeOf = (state: EditorState) => `${state.layer} ${state.caret}`

const CRESCENDO = new Set(['<', 'cresc', 'cresc.', 'crescendo'])
const DIMINUENDO = new Set(['>', 'dim', 'dim.', 'decresc', 'decresc.', 'diminuendo', 'decrescendo'])

function typed(text: string, shown: Dynamic | undefined): readonly EditorAction[] | null {
  const word = text.trim().toLowerCase()
  if (word === '') return shown ? [{ type: 'mark', mark: { kind: 'dynamic', dynamic: shown } }] : []
  if (CRESCENDO.has(word)) return [{ type: 'line', line: 'cresc' }]
  if (DIMINUENDO.has(word)) return [{ type: 'line', line: 'dim' }]
  const dynamic = DYNAMICS.find((each) => each === word)
  if (!dynamic) return null
  return dynamic === shown ? [] : [{ type: 'mark', mark: { kind: 'dynamic', dynamic } }]
}

export function DynamicField({ anchor }: { anchor: HTMLElement | null }) {
  const { t } = useTranslation('editor')
  const {
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const shown = useEditorState(dynamicAt)
  const at = useEditorState(placeOf)
  const { text, setText } = useFieldText(shown ?? '', at)
  const [wrong, setWrong] = useState(false)
  const write = (): boolean => {
    const acts = typed(text, shown)
    setWrong(acts === null)
    if (acts === null) return false
    for (const act of acts) dispatch(act)
    return true
  }
  return (
    <SheetField
      kind="dynamic"
      anchor={anchor}
      label={t('words.dynamic')}
      text={text}
      onText={(next) => {
        setWrong(false)
        setText(next)
      }}
      at={at}
      maxLength={12}
      error={wrong ? t('words.dynamicWrong') : undefined}
      onGo={() => {
        if (write()) view.openField(null)
      }}
      onClose={() => {
        write()
        view.openField(null)
      }}
    />
  )
}
