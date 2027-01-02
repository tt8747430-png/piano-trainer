import { describe, expect, it } from 'vitest'
import {
  addFlow,
  flowOf,
  focusFlow,
  playerStaves,
  playersOf,
  readDraft,
  writeDraft,
  type PieceMusic,
} from '@/entities/piece'
import {
  addInstrument,
  changeInstrument,
  divide,
  moveInstrumentUp,
  removeInstrument,
  unison,
} from './instruments'
import { notesOf, withNotes } from './notes'

const strings: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C C C C'],
  leadSheet: true,
  staves: [
    { name: 'Violins', notes: 'C5/4 | D5/4 | E5/4 | F5/4 | G5/4' },
    { name: 'Cello', clef: 'bass', notes: 'C3/4 | C3/4 | C3/4 | C3/4 | C3/4' },
  ],
  players: [
    { id: 'vn', kind: 'section', instruments: [{ instrument: 'other', staves: ['staff0'] }] },
    { id: 'vc', kind: 'section', instruments: [{ instrument: 'other', staves: ['staff1'] }] },
  ],
}

describe('a player’s instruments in the editor', () => {
  it('adds an instrument on its own staff after the player’s staves, moves it first and removes it', () => {
    const added = addInstrument(readDraft(strings), 'vn', { name: 'Viola', clef: 'alto' })
    expect(added.staves.map((staff) => staff.name)).toEqual(['Violins', 'Viola', 'Cello'])
    const [violins, cello] = playersOf(added)
    expect(violins?.instruments.map((each) => each.staves)).toEqual([['staff0'], ['staff1']])
    expect(cello && playerStaves(cello)).toEqual(['staff2'])
    const moved = moveInstrumentUp(added, 'vn', 1)
    expect(playersOf(moved)[0]?.instruments.map((each) => each.staves)).toEqual([
      ['staff1'],
      ['staff0'],
    ])
    const removed = removeInstrument(moved, 'vn', 0)
    expect(removed.staves.map((staff) => staff.name)).toEqual(['Violins', 'Cello'])
    expect(playersOf(removed)[0]?.instruments).toEqual([
      { instrument: 'other', staves: ['staff0'] },
    ])
    expect(removeInstrument(removed, 'vn', 0)).toBe(removed)
  })
})

describe('another instrument chosen for a staff', () => {
  it('brings its own transposition and leaves the one before behind', () => {
    const violins = readDraft(strings)
    const clarinet = changeInstrument(violins, 0, {
      name: 'Clarinet in B♭',
      clef: 'treble',
      transposition: 2,
    })
    expect(clarinet.staves[0]?.transposition).toBe(2)
    const flute = changeInstrument(clarinet, 0, { name: 'Flute', clef: 'treble' })
    expect(flute.staves[0]).not.toHaveProperty('transposition')
  })
})

describe('divisi in the editor, as Dorico’s divisi change', () => {
  it('divides a section’s staff for the chosen bars, adding the division staff, and returns in unison', () => {
    const divided = divide(readDraft(strings), 'staff0', { from: 1, to: 2 }, 2)
    expect(divided.staves.map((staff) => staff.name)).toEqual(['Violins', '2.', 'Cello'])
    expect(playersOf(divided)[0]?.instruments[0]?.divisi).toEqual({
      staves: ['staff1'],
      changes: [
        { bar: 2, parts: 2 },
        { bar: 4, parts: 1 },
      ],
    })
    const three = divide(divided, 'staff0', { from: 2, to: 4 }, 3)
    expect(playersOf(three)[0]?.instruments[0]?.divisi).toEqual({
      staves: ['staff1', 'staff2'],
      changes: [
        { bar: 2, parts: 2 },
        { bar: 3, parts: 3 },
      ],
    })
    expect(playersOf(unison(three, 'staff0', 3))[0]?.instruments[0]?.divisi?.changes).toEqual([
      { bar: 2, parts: 2 },
      { bar: 3, parts: 3 },
      { bar: 4, parts: 1 },
    ])
  })

  it('divides in the movement in view alone, and keeps the divisi of the others', () => {
    const divided = writeDraft(divide(readDraft(strings), 'staff0', { from: 1, to: 2 }, 2))
    const changesIn = (music: PieceMusic) =>
      readDraft(music).players?.[0]?.instruments[0]?.divisi?.changes
    const second = addFlow(divided)
    const unisonThere = writeDraft(unison(readDraft(second), 'staff0', 0))
    expect(changesIn(focusFlow(unisonThere, 'f1'))).toEqual(changesIn(divided))
    const dividedThere = writeDraft(divide(readDraft(second), 'staff0', { from: 0, to: 0 }, 2))
    expect(changesIn(focusFlow(dividedThere, 'f1'))).toEqual(changesIn(divided))
    const unisonHere = unison(readDraft(focusFlow(dividedThere, 'f1')), 'staff0', 1)
    expect(unisonHere.staves).toHaveLength(3)
    expect(changesIn(focusFlow(writeDraft(unisonHere), flowOf(second).id))).toEqual(
      changesIn(dividedThere),
    )
  })

  it('takes the empty division staff away with the last division, and keeps one that has music', () => {
    const divided = divide(readDraft(strings), 'staff0', { from: 1, to: 2 }, 2)
    expect(unison(divided, 'staff0', 1).staves.map((staff) => staff.name)).toEqual([
      'Violins',
      'Cello',
    ])
    const played = withNotes(divided, 'staff1', notesOf(divided, 'staff2'))
    expect(unison(played, 'staff0', 1).staves.map((staff) => staff.name)).toEqual([
      'Violins',
      '2.',
      'Cello',
    ])
    const second = readDraft(addFlow(writeDraft(divided)))
    const playedThere = writeDraft(
      withNotes(second, 'staff1', notesOf(divided, 'staff2').slice(0, 1)),
    )
    const first = readDraft(focusFlow(playedThere, 'f1'))
    expect(unison(first, 'staff0', 1).staves).toHaveLength(3)
  })

  it('divides only a section player’s one-staff instrument', () => {
    const solo: PieceMusic = {
      ...strings,
      players: [
        { id: 'vn', kind: 'solo', instruments: [{ instrument: 'other', staves: ['staff0'] }] },
      ],
    }
    const draft = readDraft(solo)
    expect(divide(draft, 'staff0', { from: 0, to: 1 }, 2)).toBe(draft)
  })
})
