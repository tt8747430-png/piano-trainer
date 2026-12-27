import { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useNoteSpelling } from '@/shared/i18n'
import { useElementSize } from '@/shared/lib'
import { keyFromParam, type KeyParam } from '@/shared/lib/music'
import { notate, type StaffId } from '@/shared/lib/notation'
import { runSounds, type NoteLineMeter } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { PlayButton } from '@piano/ui'
import { type ShownKeys } from '@/shared/ui'
import { leadLine, LINE_TEMPO, writtenLine } from '../model/example-sounds'
import { barsOf, lineNotes, rowsOf } from '../model/notes-example'
import { useStaffPlayhead } from '../model/use-staff-playhead'
import { FittedRow } from './FittedRow'
import { TappableStaff } from './TappableStaff'

const NOTE_ROOM = 34

export function NotesExample({
  notes,
  bass,
  clef,
  meter,
  keyParam,
  onShow,
}: {
  notes: string
  bass?: string
  clef: StaffId
  meter: NoteLineMeter
  keyParam: KeyParam
  onShow: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  const playback = usePlayback<'line'>()
  const { line, played } = useMemo(() => {
    const key = keyFromParam(keyParam)
    const written = { notes, bass, clef, meter, key }
    return { line: writtenLine(written), played: lineNotes(leadLine(written)) }
  }, [notes, bass, clef, meter, keyParam])
  const score = useMemo(() => notate(line), [line])
  const follow = playback.playing === 'line' ? playback.handle : null
  const at = useStaffPlayhead(follow, line, LINE_TEMPO)
  const space = useRef<HTMLDivElement>(null)
  const width = useElementSize(space).width
  const rows = useMemo(() => {
    const room = width > 0 ? Math.max(4, Math.floor(width / NOTE_ROOM)) : Number.POSITIVE_INFINITY
    return rowsOf(line, room).map(({ from, to, fills }) => {
      const music = barsOf(line, from, to)
      return {
        from,
        fills,
        start: line.bars[from]?.startTick ?? 0,
        end: line.bars[to]?.startTick ?? Number.POSITIVE_INFINITY,
        music,
        score: from === 0 && to === line.bars.length ? score : notate(music),
      }
    })
  }, [line, score, width])
  return (
    <figure ref={space} className="mt-2 flex w-full flex-col gap-1">
      <div className="relative z-30 flex min-h-11 items-center gap-2">
        <figcaption className="flex-1 text-lg font-bold text-balance [word-spacing:0.2em]">
          {played.map(spell).join(' ')}
        </figcaption>
        <PlayButton
          label={t('play')}
          playing={playback.playing === 'line'}
          onClick={() => playback.toggle('line', () => runSounds(line, LINE_TEMPO))}
        />
      </div>
      {rows.map((row) => (
        <FittedRow key={row.from}>
          <TappableStaff
            music={row.music}
            score={row.score}
            {...(bass === undefined ? { staff: clef } : {})}
            firstBar={row.from + 1}
            goesOn={Number.isFinite(row.end)}
            fill={row.fills ? width : undefined}
            tempo={LINE_TEMPO}
            playhead={at !== null && at >= row.start && at < row.end ? at - row.start : null}
            onShow={onShow}
          />
        </FittedRow>
      ))}
    </figure>
  )
}
