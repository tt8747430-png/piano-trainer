import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useShallow } from 'zustand/react/shallow'
import { Piano } from '@/features/playback'
import {
  notesAt,
  type EditorState,
  useEditorState,
  useScoreEditorContext,
  useEditorKeys,
} from '@/features/edit-score'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { cn } from '@piano/ui/lib'
import { hasFinePointer } from '@/shared/lib'
import { keyboardRange, midi, type KeyRange, type Midi } from '@piano/music'
import { AREA_HOOK, PanelEdge, useFocusKept } from '@piano/ui'
import { useKeysPanel } from '../model/use-keys-panel'

const MIDDLE: readonly Midi[] = [midi(48), midi(72)]

const TO_WRITE_ON: KeyRange = { from: midi(48), to: midi(83) }

const caretKeys = ({ draft, caret, layer }: EditorState): Midi[] =>
  layer === 'chords' ? [] : notesAt(draft, layer, caret).map((n) => n.midi)

const handsHere = ({ draft, caret }: EditorState): Midi[] =>
  (['rh', 'lh'] as const).flatMap((hand) => notesAt(draft, hand, caret).map((n) => n.midi))

function scoreSpan({ draft }: EditorState): KeyRange {
  return keyboardRange(
    [...draft.staves.flatMap((staff) => staff.notes), ...draft.hands.rh, ...draft.hands.lh].map(
      (n) => n.midi,
    ),
    TO_WRITE_ON,
  )
}

export function EditorKeyboard({
  stepAside = false,
  edge,
}: {
  stepAside?: boolean
  edge?: 'right' | 'inside'
}) {
  const { actions } = useScoreEditorContext()
  const here = useEditorState(useShallow(caretKeys))
  const range = useEditorState(useShallow(scoreSpan))
  const hands = useEditorState(useShallow(handsHere))
  const keys = useMemo(() => {
    const written = [...here, ...hands]
    return written.length > 0 ? written : MIDDLE
  }, [here, hands])
  const selected = useMemo(() => new Set(here), [here])
  const panel = useKeysPanel()
  const { t } = useTranslation('common')
  const [height, setHeight] = useState<number>()
  const { letters } = useEditorKeys()
  const { typing } = useSettings(selectKeyboard)
  const shown = panel.shown && !stepAside
  const typable = letters === 'piano'
  const typesHere = shown && typable && typing && hasFinePointer()
  const { keysType } = actions
  useEffect(() => (typesHere ? keysType() : undefined), [typesHere, keysType])
  useFocusKept(shown)
  if (!shown) return null
  return (
    <div
      {...AREA_HOOK.on('keys')}
      className={cn(
        'relative vt-keys print:hidden min-w-0 shrink-0',
        edge === undefined
          ? '-mx-gutter'
          : edge === 'inside'
            ? undefined
            : 'mr-[calc(-1*var(--gutter))]',
      )}
    >
      {edge === 'inside' ? (
        <PanelEdge
          panel="editor-keys"
          side="top"
          label={t('resize.keys')}
          start={150}
          least={96}
          most={260}
          onSize={setHeight}
          onFold={(folded) => panel.show(!folded)}
        />
      ) : null}
      <Piano
        place="panel"
        range={range}
        keys={keys}
        selected={selected}
        onKeyPress={actions.play}
        typing={typable ? 'keys' : 'off'}
        height={height}
      />
    </div>
  )
}
