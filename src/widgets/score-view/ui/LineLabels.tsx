import { useTranslation } from 'react-i18next'
import type { PointerEvent } from 'react'
import { beatUnit, tempoRange, unitNote } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import { LabelRow, type BarLabel, type PrintLabel, type ScoreLayout } from '@/shared/ui/score'
import type { EditPrinted } from '../model/printed'
import { useDragAlong } from './use-drag-along'
import { useShiftGrab, type OnLabelShift } from './use-shift-grab'
import { useTouchTarget } from './use-touch-target'

const PART =
  'relative z-30 cursor-pointer rounded-control transition-colors duration-quick hover:duration-0 ease-out before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-(--reach) before:min-w-(--reach) before:-translate-1/2 before:content-[""] hover:bg-foreground/5 hover:text-foreground focus-visible:rounded-mark focus-visible:outline-offset-2'

export function LineLabels({
  layout,
  music,
  labels,
  bars,
  from,
  onSectionMove,
  onLabelShift,
  headings,
  chordSymbols,
  row,
  size,
  edit,
}: {
  layout: ScoreLayout
  music: TimedMusic
  labels: readonly BarLabel[]
  bars: readonly number[]
  from: number
  onSectionMove?: ((section: number, to: number, joins: boolean) => boolean) | undefined
  onLabelShift?: OnLabelShift | undefined
  headings: readonly string[]
  chordSymbols: boolean
  row: number
  size: number
  edit: EditPrinted
}) {
  const { t } = useTranslation(['editor', 'music'])
  const reach = { '--reach': `${useTouchTarget()}px` }
  const barX = (bar: number) => layout.measures[bars.indexOf(bar)]?.x ?? 0
  const drag = useDragAlong<{ from: number; x: number; section: number }>({
    places: bars,
    xOf: barX,
    onMove: (item, to, joins) => onSectionMove?.(item.section, to, joins) ?? false,
  })
  const grab = useShiftGrab(layout, onLabelShift)
  const printed: PrintLabel = (part, content) => {
    if (part.kind === 'section') {
      const at = bars[labels.findIndex((label) => label.section === part.section)]
      return edit(
        { kind: 'section', section: part.section },
        <button
          type="button"
          data-slot="section-name"
          {...(onSectionMove && part.section > 0 && at !== undefined
            ? {
                onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
                  if (event.shiftKey) {
                    event.stopPropagation()
                    drag({ from: at, x: barX(at), section: part.section })(event)
                  }
                },
              }
            : {})}
          className={PART}
          style={reach}
        >
          {content}
        </button>,
      )
    }
    const unit = music.tempoUnit ?? beatUnit(music.meter)
    const mark = tempoRange(part.tempo, music.tempoTo, unit, music.meter)
    const said =
      unit === beatUnit(music.meter)
        ? t('music:bpm', { tempo: mark })
        : `${unitNote(unit)} = ${mark}`
    const name = t('editor:printed.tempoMark', { bpm: said })
    return edit(
      { kind: 'tempo' },
      <button
        type="button"
        tabIndex={-1}
        data-slot="tempo"
        aria-label={name}
        title={name}
        className={PART}
        style={reach}
      >
        {content}
      </button>,
    )
  }
  return (
    <LabelRow
      layout={layout}
      labels={labels}
      headings={headings}
      chords={chordSymbols ? music.chords : []}
      meter={music.meter}
      tempoUnit={music.tempoUnit}
      tempoText={music.tempoText}
      tempoTo={music.tempoTo}
      row={row}
      size={size}
      printed={printed}
      bars={bars}
      from={from}
      onGrab={grab}
    />
  )
}
