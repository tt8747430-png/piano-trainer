import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { explodeNotes, implodeNotes, movedToStaff } from './explode'

const two = (upper: string, lower: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: upper }, { notes: lower }],
  leadSheet: true,
})

const WHOLE = { from: 0, to: 4 * 10080 }

describe('implode and explode by voice', () => {
  it('implodes a note of another length into its own voice instead of dropping it', () => {
    const draft = implodeNotes(readDraft(two('C5/4', 'E4/2 G4/2')), 'staff0', WHOLE)
    expect(writeDraft(draft).staves?.[0]?.notes).toBe('C5/4 v2:E4/2@1 v2:G4/2@3')
  })

  it('implodes a note that would cover the next one into its own voice', () => {
    const draft = implodeNotes(readDraft(two('r/1 C5/3', 'E4/2 G4/2')), 'staff0', WHOLE)
    expect(writeDraft(draft).staves?.[0]?.notes).toBe('r/1 v2:E4/2@1 C5/3 v2:G4/2@3')
  })

  it('explodes each voice onto its own staff', () => {
    const draft = explodeNotes(readDraft(two('C5/4 v2:E4/2@1 v2:G4/2@3', 'r/4')), 'staff0', WHOLE)
    const music = writeDraft(draft)
    expect(music.staves?.[0]?.notes).toBe('C5/4')
    expect(music.staves?.[1]?.notes).toBe('E4/2 G4/2')
  })

  it('ends a note held on the staff below where the exploded music begins', () => {
    const half = { from: 2 * 10080, to: 4 * 10080 }
    const draft = explodeNotes(readDraft(two('r/2 C5+E5/2', 'G4/4')), 'staff0', half)
    expect(writeDraft(draft).staves?.map((staff) => staff.notes)).toEqual(['r/2 E5/2', 'G4/2 C5/2'])
  })

  it('moves the chosen notes to the staff below, not crossed, and back', () => {
    const down = movedToStaff(readDraft(two('C5/2 E5/2', 'r/4')), 'staff0', 0, 1)
    expect(writeDraft(down).staves?.map((staff) => staff.notes)).toEqual(['r/2 E5/2', 'C5/2'])
    const up = movedToStaff(down, 'staff1', 0, -1)
    expect(writeDraft(up).staves?.map((staff) => staff.notes)).toEqual(['C5/2 E5/2', 'r/4'])
  })
})
