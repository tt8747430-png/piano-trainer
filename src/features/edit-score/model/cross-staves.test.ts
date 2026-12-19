import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { crossNotes } from './notes'

const ORGAN: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'C4/4' }, { notes: 'C3/4' }],
  players: [
    {
      id: 'organ',
      kind: 'solo',
      instruments: [{ instrument: 'organ', staves: ['staff0', 'staff1'] }],
    },
  ],
  leadSheet: true,
}

const staffNotes = (music: PieceMusic) => writeDraft(readDraft(music)).staves?.map((s) => s.notes)

describe('crossing notes between the staves of one player, as Dorico does', () => {
  it('crosses a note to the staff below and the one above, and back home', () => {
    const draft = readDraft(ORGAN)
    const down = crossNotes(draft, 'staff0', 0, 'below')
    expect(writeDraft(down).staves?.[0]?.notes).toBe('C4*/4')
    expect(writeDraft(crossNotes(down, 'staff0', 0, 'above')).staves?.[0]?.notes).toBe('C4/4')
    const up = crossNotes(draft, 'staff1', 0, 'above')
    expect(writeDraft(up).staves?.[1]?.notes).toBe('C3*u/4')
    expect(staffNotes({ ...ORGAN, staves: [{ notes: 'C4*/4' }, { notes: 'C3*u/4' }] })).toEqual([
      'C4*/4',
      'C3*u/4',
    ])
  })

  it('crosses only to a staff of the same player', () => {
    const draft = readDraft(ORGAN)
    expect(crossNotes(draft, 'staff0', 0, 'above')).toBe(draft)
    expect(crossNotes(draft, 'staff1', 0, 'below')).toBe(draft)
  })

  it('keeps the piano’s crossing between the hands', () => {
    const piano = readDraft({
      ...ORGAN,
      staves: undefined,
      players: undefined,
      leadSheet: false,
      hands: { rh: 'C5/1', lh: 'C3/1' },
    })
    const crossed = crossNotes(piano, 'rh', 0, 'below')
    expect(writeDraft(crossed).hands?.rh).toMatch(/^C5\*\/1/)
    expect(crossNotes(crossed, 'rh', 0, 'above')).toEqual(piano)
  })
})
