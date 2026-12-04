import type { StaffNote } from '@/shared/lib/arrangement'
import { PIANO } from '@/shared/lib/music'
import { readBeats, ticksIn } from './beats'
import { ContentError } from './content-error'
import { readMarks } from './note-marks'
import { readPitch } from './note-text'
import type { ChartPiece } from './types'

export function parseStaff(piece: ChartPiece, place: number): StaffNote[] {
  const text = piece.staves?.[place]?.notes
  if (text === undefined) return []
  const notes: StaffNote[] = []
  let tick = 0
  const tokens = text.split(/\s+/).filter((token) => token !== '' && token !== '|')
  tokens.forEach((token, i) => {
    const [, played = token, marksText] = /^([^[\]]*)(?:\[([^\]]*)\])?$/.exec(token) ?? []
    const marks = marksText === undefined ? undefined : readMarks(marksText)
    const [pitch = '', beatsText = '', ...extra] = played.split('/')
    const beats = readBeats(beatsText)
    const durationTicks = beats === null ? null : ticksIn(beats)
    const read = pitch === 'r' ? null : readPitch(pitch)
    const written = read && read.midi >= PIANO.from && read.midi <= PIANO.to ? read : null
    const unread = marks === null || (marks !== undefined && pitch === 'r')
    if (
      extra.length > 0 ||
      unread ||
      durationTicks === null ||
      (pitch !== 'r' && written === null)
    ) {
      throw new ContentError(
        piece.id,
        { staff: place + 1, note: i + 1 },
        `cannot read the note "${token}"`,
      )
    }
    if (written !== null)
      notes.push({ ...written, startTick: tick, durationTicks, ...(marks ? { marks } : {}) })
    tick += durationTicks
  })
  return notes
}
