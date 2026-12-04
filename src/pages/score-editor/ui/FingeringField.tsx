import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { fingeredAt, isHandLayer, notesOf, startNear } from '@/features/score-editor'
import { FINGERS, type Finger } from '@/shared/lib/music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useFieldText } from '../model/use-field-text'
import { SheetField } from './SheetField'

const typedFingers = (text: string) => text.replace(/[^1-5 ]/g, '')

const fingersOf = (text: string): Finger[] =>
  [...text].flatMap((typed) => FINGERS.filter((finger) => String(finger) === typed))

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
  const shown = notes.flatMap((n) => (n.finger === undefined ? [] : [n.finger])).join(' ')
  const { text, setText, wrong, markWrong } = useFieldText(shown, at)

  const write = (): boolean => {
    const fingers = fingersOf(text)
    if (fingers.join(' ') === shown) return true
    if (fingers.length > notes.length) return false
    dispatch({ type: 'fingers', fingers })
    return true
  }
  const go = (direction: -1 | 1) => {
    if (!write()) {
      markWrong()
      return
    }
    const { draft, layer, caret } = store.getState()
    if (!isHandLayer(layer)) return
    const next = startNear(notesOf(draft, layer), caret, direction)
    if (next !== null) dispatch({ type: 'place', tick: next, layer })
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
      onClose={() => {
        write()
        view.openField(null)
      }}
    />
  )
}
