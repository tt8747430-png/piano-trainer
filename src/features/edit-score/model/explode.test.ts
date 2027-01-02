import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { midi } from '@piano/music'
import { explodeNotes, implodeNotes, movedToStaff } from './explode'
import { deleteNotes } from './notes'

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

describe('words of notes put onto a staff that has words', () => {
  const sung = (verses: readonly [readonly string[], readonly string[]]) =>
    readDraft({
      ...two('C5/2 E5/2', 'C4/2 E4/2'),
      words: [
        { on: 0, verses: verses[0] },
        { on: 1, verses: verses[1] },
      ],
      lyricsOn: 'rh',
    })
  const words = (draft: Draft) =>
    writeDraft(draft).words?.map(({ on, voice, verses }) => [on, voice ?? 1, ...verses])

  it('are saved beside the other verses of the chord', () => {
    const draft = movedToStaff(sung([['la lo'], ['', 'do re']]), 'staff0', WHOLE, 1)
    expect(words(draft)).toEqual([[1, 1, 'la lo', 'do re']])
  })

  it('sing in a voice of their own where the verse is taken', () => {
    const draft = movedToStaff(sung([['la lo'], ['do re']]), 'staff0', WHOLE, 1)
    expect(words(draft)).toEqual([
      [1, 1, 'do re'],
      [1, 2, 'la lo'],
    ])
  })

  it('stay one line when both staves sing the same', () => {
    const draft = implodeNotes(sung([['la lo'], ['la lo']]), 'staff0', WHOLE)
    expect(words(draft)?.[0]).toEqual([0, 1, 'la lo'])
    expect(writeDraft(draft).staves?.[0]?.notes).toBe('C4+C5/2 E4+E5/2')
  })
})

it('a syllable of another verse stays with the chord when its note is deleted', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    hands: { rh: 'C5+E5/4', lh: 'C3/4' },
  })
  const verse = (text: string) => ({ text, hyphen: false, held: 0 })
  const rh = draft.hands.rh.map((n) => ({
    ...n,
    lyrics: n.midi === 72 ? [null, verse('do')] : [verse('la')],
  }))
  const left = deleteNotes({ ...draft, hands: { ...draft.hands, rh } }, 'rh', {
    at: 0,
    key: midi(72),
  })
  expect(left.hands.rh.map((n) => n.lyrics?.map((each) => each?.text))).toEqual([['la', 'do']])
})
