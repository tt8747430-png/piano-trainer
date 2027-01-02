import { usePitchName } from '@piano/ui/music'
import { Music2, Spline, Type } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  barBeatOf,
  chosenRange,
  chosenTick,
  ratioAt,
  restForField,
  selectedStaves,
  spellNotes,
  restWords,
  useEditorState,
  useLayerName,
  useMarkName,
  useRangePlace,
  useStaffHeads,
  useValueWord,
  VALUE_GLYPHS,
  valueOf,
  useScoreEditorContext,
  writtenAcross,
} from '@/features/edit-score'

const MOST_NAMED = 4

const TEXTS: ReadonlySet<string> = new Set([
  'text',
  'expression',
  'swing',
  'figures',
  'numeral',
  'nashville',
  'tempo',
])

function MarkSign({ kind }: { kind: string }) {
  const Sign =
    kind === 'slur' || kind === 'lv' || kind.startsWith('tie')
      ? Spline
      : TEXTS.has(kind)
        ? Type
        : Music2
  return <Sign className="size-6" />
}

export function SelectionCard() {
  const { t } = useTranslation(['editor', 'music'])
  const state = useEditorState((now) => now)
  const markName = useMarkName()
  const valueWord = useValueWord()
  const nameOf = usePitchName()
  const { view } = useScoreEditorContext()
  const layerName = useLayerName(useStaffHeads())
  const { draft, mark } = state
  const notes = writtenAcross(state, view)
  const staves = selectedStaves(draft, state.layer, state.selection).filter(
    (layer) => spellNotes({ ...state, layer }).length > 0,
  )
  const [firstLayer] = staves
  const [first] = notes
  const same = notes.every((note) => note.durationTicks === first?.durationTicks)
  const value =
    first && firstLayer && same
      ? valueOf(first.durationTicks, draft.meter, ratioAt(draft, firstLayer, first))
      : null
  const names = notes.map((note) => nameOf(note.midi, note.spelled)).join(' ')
  const atRest = mark ? undefined : restForField(state, 'words')?.marks
  const title = mark
    ? markName(mark.kind)
    : atRest
      ? [
          t('printed.mark.rest'),
          ...restWords(state),
          ...(atRest.articulations ?? []).map(markName),
        ].join(' · ')
      : notes.length > MOST_NAMED
        ? t('music:noteRoll.notes', { count: notes.length })
        : names
  const tick = mark?.tick ?? first?.startTick ?? chosenTick(state)
  const layers = mark ? [mark.layer] : staves.length > 0 ? staves : [state.layer]
  const range = mark ? null : chosenRange(state)
  const rangePlace = useRangePlace()
  const place = range ? rangePlace(range) : t('printed.placeAt', { ...barBeatOf(draft, tick) })
  return (
    <div
      data-slot="selection-card"
      className="flex min-w-0 flex-1 basis-40 @3xl:basis-64 items-center gap-3"
    >
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-control bg-muted text-2xl leading-none text-foreground"
      >
        {mark ? (
          <MarkSign kind={mark.kind} />
        ) : value ? (
          VALUE_GLYPHS[value.value]
        ) : atRest ? (
          <Type className="size-6" />
        ) : (
          <Music2 />
        )}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="line-clamp-2 text-base leading-tight font-semibold">
          {title}
          {!mark && value ? `, ${valueWord(value)}` : null}
        </span>
        <span className="line-clamp-2 text-sm leading-tight text-balance text-muted-foreground tabular-nums">
          {layers.map(layerName).join(', ')} · {place}
        </span>
      </span>
    </div>
  )
}
