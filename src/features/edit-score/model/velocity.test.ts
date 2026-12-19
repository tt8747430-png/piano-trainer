import { describe, expect, it } from 'vitest'
import { catalogPatterns } from '@/entities/pattern'
import { arrangePiece, ownChoice, readDraft, writeDraft, type Piece } from '@/entities/piece'
import { velocityNotes } from './velocity'

const SONG: Piece = {
  id: 'loud',
  kind: 'song',
  title: 'Loud',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'C5/2 D5/2' }],
  leadSheet: true,
}

describe('a note’s own velocity', () => {
  it('is saved on the note and played instead of the staff’s', () => {
    const draft = velocityNotes(readDraft(SONG), 'staff0', 0, 110)
    const music = writeDraft(draft)
    expect(music.staves?.[0]?.notes).toBe('C5/2[vel:110] D5/2')
    const song: Piece = { ...SONG, ...music }
    const played = arrangePiece(song, ownChoice(song), catalogPatterns)
    const [first, second] = played.notes.filter((n) => n.hand === 'staff')
    expect(first?.velocity).toBeGreaterThan(second?.velocity ?? 1)
    expect((first?.velocity ?? 0) / (second?.velocity ?? 1)).toBeCloseTo(110 / 64)
    expect(writeDraft(velocityNotes(draft, 'staff0', 0, null)).staves?.[0]?.notes).toBe('C5/2 D5/2')
  })
})
