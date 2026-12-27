import { Music2, Spline, Type } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  barBeatOf,
  chosenTick,
  spellNotesAcross,
  useEditorState,
  useLayerName,
  useMarkName,
  useStaffHeads,
  useValueWord,
  VALUE_GLYPHS,
  valueOf,
} from '@/features/edit-score'
import { printedPitch } from '@/shared/lib/music'
import { useOctaveShift } from '@/shared/ui'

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
  const { t } = useTranslation('editor')
  const state = useEditorState((now) => now)
  const markName = useMarkName()
  const valueWord = useValueWord()
  const shift = useOctaveShift()
  const layerName = useLayerName(useStaffHeads())
  const { draft, mark } = state
  const notes = spellNotesAcross(state)
  const [first] = notes
  const same = notes.every((note) => note.durationTicks === first?.durationTicks)
  const value = first && same ? valueOf(first.durationTicks, draft.meter) : null
  const names = notes.map((note) => printedPitch(note.midi, note.spelled, shift)).join(' ')
  const title = mark
    ? markName(mark.kind)
    : notes.length > MOST_NAMED
      ? t('roll.notes', { count: notes.length })
      : names
  const tick = mark?.tick ?? first?.startTick ?? chosenTick(state)
  const layer = mark?.layer ?? state.layer
  return (
    <div
      data-slot="selection-card"
      className="flex items-center gap-3 rounded-card bg-link/10 p-2 pr-3 text-foreground ring-1 ring-link/40"
    >
      <span
        aria-hidden
        className="grid size-14 shrink-0 place-items-center rounded-control bg-link text-3xl leading-none text-background"
      >
        {mark ? <MarkSign kind={mark.kind} /> : value ? VALUE_GLYPHS[value.value] : <Music2 />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-lg font-semibold">{title}</span>
        {!mark && value ? <span className="text-sm">{valueWord(value)}</span> : null}
        <span className="text-sm text-pretty text-muted-foreground tabular-nums">
          {layerName(layer)} · {t('printed.placeAt', { ...barBeatOf(draft, tick) })}
        </span>
      </span>
    </div>
  )
}
