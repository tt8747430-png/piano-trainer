import { useTranslation } from 'react-i18next'
import { beatUnit, tempoMark, unitNote } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import { use, type PointerEvent } from 'react'
import { followPointer } from '@/shared/lib'
import {
  LabelRow,
  LabelShiftsShown,
  spaceOf,
  type BarLabel,
  type PrintLabel,
  type ScoreLayout,
} from '@/shared/ui/score'
import type { EditPrinted } from '../model/printed'
import { useDragAlong } from './use-drag-along'

const PART =
  'relative z-30 cursor-pointer rounded-control transition-colors duration-200 ease-out before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-11 before:min-w-11 before:-translate-1/2 before:content-[""] hover:bg-foreground/5 hover:text-foreground focus-visible:-outline-offset-3'

export function LineLabels({
  layout,
  music,
  labels,
  bars,
  onSectionMove,
  onLabelShift,
  headings,
  chordNames,
  row,
  size,
  edit,
}: {
  layout: ScoreLayout
  music: TimedMusic
  labels: readonly BarLabel[]
  bars: readonly number[]
  onSectionMove?: ((section: number, to: number, joins: boolean) => boolean) | undefined
  onLabelShift?: ((key: string, x: number, y: number, joins: boolean) => boolean) | undefined
  headings: readonly string[]
  chordNames: boolean
  row: number
  size: number
  edit: EditPrinted
}) {
  const { t } = useTranslation(['editor', 'music'])
  const barX = (bar: number) => layout.measures[bars.indexOf(bar)]?.x ?? 0
  const drag = useDragAlong<{ from: number; x: number; section: number }>({
    places: bars,
    xOf: barX,
    onMove: (item, to, joins) => onSectionMove?.(item.section, to, joins) ?? false,
  })
  const shifts = use(LabelShiftsShown)
  const grab = (key: string, event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0 || event.shiftKey || !onLabelShift) return
    event.stopPropagation()
    event.preventDefault()
    const element = event.currentTarget
    const box = element.getBoundingClientRect()
    const zoom = element.offsetWidth > 0 ? box.width / element.offsetWidth : 1
    const half = spaceOf(layout) / 2
    const start = shifts[key] ?? { x: 0, y: 0 }
    const x = event.clientX
    const y = event.clientY
    let held = false
    let joins = false
    followPointer(
      (moved) => {
        const dx = (moved.clientX - x) / zoom
        const dy = (moved.clientY - y) / zoom
        if (!held && Math.hypot(dx, dy) < 8) return
        held = true
        const next = {
          x: Math.round(start.x + dx / half),
          y: Math.round(start.y + dy / half),
        }
        joins = onLabelShift(key, next.x, next.y, joins) || joins
      },
      () => {
        if (held)
          window.addEventListener('click', (click) => click.stopPropagation(), {
            capture: true,
            once: true,
          })
      },
    )
  }
  const printed: PrintLabel = (part, content) => {
    if (part.kind === 'section') {
      const at = bars[labels.findIndex((label) => label.section === part.section)]
      return edit(
        { kind: 'section', section: part.section },
        <button
          type="button"
          data-slot="section-name"
          onPointerDown={
            onSectionMove && part.section > 0 && at !== undefined
              ? (event: PointerEvent<HTMLButtonElement>) => {
                  if (event.shiftKey) {
                    event.stopPropagation()
                    drag({ from: at, x: barX(at), section: part.section })(event)
                  }
                }
              : undefined
          }
          className={PART}
        >
          {content}
        </button>,
      )
    }
    const unit = music.tempoUnit ?? beatUnit(music.meter)
    const mark = tempoMark(part.tempo, unit, music.meter)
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
      chords={chordNames ? music.chords : []}
      meter={music.meter}
      tempoUnit={music.tempoUnit}
      row={row}
      size={size}
      printed={printed}
      bars={bars}
      onGrab={onLabelShift ? grab : undefined}
    />
  )
}
