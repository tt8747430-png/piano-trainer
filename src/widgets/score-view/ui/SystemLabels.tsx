import { useTranslation } from 'react-i18next'
import type { PointerEvent } from 'react'
import { beatUnit, tempoRange, unitNote } from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { cn } from '@piano/ui/lib'
import { useEditorState } from '@/features/edit-score'
import { LabelRow, type PrintLabel, type ScoreLayout } from '@piano/ui/score'
import { useCapoChords } from '../model/use-capo-chords'
import { PRINTED_PART } from '../model/printed'
import type { SheetGestures } from '../model/sheet-gestures'
import type { SystemBars } from '../model/system-music'
import { PrintedEdit } from './PrintedEdit'
import { useDragAlong } from './use-drag-along'
import { useMoveGrab } from './use-move-grab'
import { useTouchTarget } from './use-touch-target'

export function SystemLabels({
  layout,
  music,
  system: { labels, start, ...system },
  onSectionMove,
  onItemMove,
  headings,
  chordSymbols,
  row,
  size,
  diagrams = false,
}: {
  layout: ScoreLayout
  music: TimedMusic
  system: SystemBars
  onSectionMove: SheetGestures['onSectionMove']
  onItemMove: SheetGestures['onItemMove']
  headings: readonly string[]
  chordSymbols: boolean
  row: number
  size: number
  diagrams?: boolean
}) {
  const { t } = useTranslation(['editor', 'music'])
  const unnamed = useEditorState((state) =>
    state.draft.sections
      .flatMap(({ mark }, at) => (mark.unnamed && !mark.detail ? [at] : []))
      .join(),
  ).split(',')
  const reach = { '--reach': `${useTouchTarget()}px` }
  const bars = system.bars.map((placed) => placed.index)
  const barX = (bar: number) => layout.measures[bars.indexOf(bar)]?.x ?? 0
  const drag = useDragAlong<{ from: number; x: number; section: number }>({
    places: bars,
    xOf: barX,
    onMove: (item, to, joins) => onSectionMove(item.section, to, joins),
    chosen: () => false,
  })
  const chords = useCapoChords(music)
  const grab = useMoveGrab(layout, onItemMove)
  const printed: PrintLabel = (part, content) => {
    if (part.kind === 'section') {
      const at = bars[labels.findIndex((label) => label.section === part.section)]
      return (
        <PrintedEdit
          printed={{ kind: 'section', section: part.section }}
          trigger={
            <button
              type="button"
              data-slot="section-name"
              {...(part.section > 0 && at !== undefined
                ? {
                    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
                      if (event.shiftKey) {
                        event.stopPropagation()
                        drag({ from: at, x: barX(at), section: part.section })(event)
                      }
                    },
                  }
                : {})}
              className={cn(
                PRINTED_PART,
                unnamed.includes(String(part.section)) &&
                  'font-normal text-muted-foreground opacity-60',
              )}
              style={reach}
            >
              {content}
            </button>
          }
        />
      )
    }
    const unit = music.tempoUnit ?? beatUnit(music.meter)
    const mark = tempoRange(part.tempo, music.tempoTo, unit, music.meter)
    const said =
      unit === beatUnit(music.meter)
        ? t('music:bpm', { tempo: mark })
        : `${unitNote(unit)} = ${mark}`
    const name = t('editor:printed.tempoMark', { bpm: said })
    return (
      <PrintedEdit
        printed={{ kind: 'tempo' }}
        trigger={
          <button
            type="button"
            tabIndex={-1}
            data-slot="tempo"
            aria-label={name}
            title={name}
            className={PRINTED_PART}
            style={reach}
          >
            {content}
          </button>
        }
      />
    )
  }
  return (
    <LabelRow
      layout={layout}
      labels={labels}
      headings={headings}
      chords={chordSymbols ? chords : []}
      meter={music.meter}
      tempoUnit={music.tempoUnit}
      tempoText={music.tempoText}
      tempoTo={music.tempoTo}
      row={row}
      size={size}
      diagrams={diagrams}
      printed={printed}
      bars={bars}
      from={start}
      onGrab={grab}
    />
  )
}
