import { useEffect, useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { keysRange, LiveKeyboard, useFoldKeys } from '@/features/playback'
import { notesAt, type EditorState } from '@/features/edit-score'
import { selectKeyboard, useSettings } from '@/entities/settings'
import { cn, hasFinePointer } from '@/shared/lib'
import { midi, rangeOf, type KeyRange, type Midi } from '@/shared/lib/music'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useEditorKeys } from '../model/use-editor-keys'
import { AREA_HOOK } from '@/shared/ui'

const MIDDLE: KeyRange = { from: midi(48), to: midi(72) }

const caretKeys = ({ draft, caret, layer }: EditorState): Midi[] =>
  layer === 'chords' ? [] : notesAt(draft, layer, caret).map((n) => n.midi)

const handsHere = ({ draft, caret }: EditorState): Midi[] =>
  (['rh', 'lh'] as const).flatMap((hand) => notesAt(draft, hand, caret).map((n) => n.midi))

function scoreSpan({ draft }: EditorState): KeyRange {
  return keysRange(
    [...draft.staves.flatMap((staff) => staff.notes), ...draft.hands.rh, ...draft.hands.lh].map(
      (n) => n.midi,
    ),
  )
}

export function EditorKeyboard({
  stepAside = false,
  edge,
  height,
}: {
  stepAside?: boolean
  edge?: 'left' | 'right' | 'inside'
  height?: number | undefined
}) {
  const { actions } = useScoreEditorContext()
  const here = useEditorState(useShallow(caretKeys))
  const range = useEditorState(useShallow(scoreSpan))
  const hands = useEditorState(useShallow(handsHere))
  const inView = useMemo(() => rangeOf([...here, ...hands]) ?? MIDDLE, [here, hands])
  const selected = useMemo(() => new Set(here), [here])
  const { folded } = useFoldKeys()
  const { letters } = useEditorKeys()
  const { typing } = useSettings(selectKeyboard)
  const shown = !folded && !stepAside
  const typable = letters === 'piano'
  const typesHere = shown && typable && typing && hasFinePointer()
  const { keysType } = actions
  useEffect(() => (typesHere ? keysType() : undefined), [typesHere, keysType])
  if (!shown) return null
  return (
    <div
      {...AREA_HOOK.on('keys')}
      className={cn(
        'vt-keys min-w-0 shrink-0',
        edge === undefined
          ? '-mx-gutter'
          : edge === 'inside'
            ? undefined
            : edge === 'left'
              ? '-mr-3 ml-[calc(-1*var(--gutter))]'
              : '-ml-3 mr-[calc(-1*var(--gutter))]',
      )}
    >
      <LiveKeyboard
        range={range}
        inView={inView}
        fitInView
        selected={selected}
        onKeyPress={actions.play}
        spacePedal={false}
        typable={typable}
        height={height}
      />
    </div>
  )
}
