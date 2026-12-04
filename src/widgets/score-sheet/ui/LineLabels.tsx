import { useTranslation } from 'react-i18next'
import { beatUnit, tempoMark, unitNote } from '@/shared/lib/music'
import type { TimedMusic } from '@/shared/lib/notation'
import { LabelRow, type BarLabel, type PrintLabel, type ScoreLayout } from '@/shared/ui/score'
import type { EditPrinted } from '../model/printed'

const PART =
  'relative z-30 cursor-pointer rounded-control transition-colors duration-200 ease-out before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-11 before:min-w-11 before:-translate-1/2 before:content-[""] hover:bg-foreground/5 hover:text-foreground focus-visible:-outline-offset-3'

export function LineLabels({
  layout,
  music,
  labels,
  headings,
  chordNames,
  row,
  size,
  edit,
}: {
  layout: ScoreLayout
  music: TimedMusic
  labels: readonly BarLabel[]
  headings: readonly string[]
  chordNames: boolean
  row: number
  size: number
  edit: EditPrinted
}) {
  const { t } = useTranslation(['editor', 'music'])
  const printed: PrintLabel = (part, content) => {
    if (part.kind === 'section')
      return edit(
        { kind: 'section', section: part.section },
        <button type="button" data-slot="section-name" className={PART}>
          {content}
        </button>,
      )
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
    />
  )
}
