import type { Key } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import { useNoteSpelling } from '@piano/ui/lib'
import { useMemo } from 'react'
import { leadLine, LINE_TEMPO, WrittenMusic, writtenLine } from '@/features/playback'
import type { NoteLineMeter } from '@/shared/lib/schedule'

export function NotesExample({
  notes,
  bass,
  clef,
  meter,
  musicKey: key,
}: {
  notes: string
  bass?: string | undefined
  clef: StaffId
  meter: NoteLineMeter
  musicKey: Key
}) {
  const spell = useNoteSpelling()
  const { music, tune } = useMemo(() => {
    const line = { notes, bass, clef, meter, key }
    return { music: writtenLine(line), tune: leadLine(line).notes }
  }, [notes, bass, clef, meter, key])
  const names = tune
    .toSorted((a, b) => a.startTick - b.startTick)
    .map(({ spelled }) => spell(spelled))
    .join(' ')
  return (
    <WrittenMusic
      music={music}
      tempo={LINE_TEMPO}
      title={<span className="[word-spacing:0.2em]">{names}</span>}
    />
  )
}
