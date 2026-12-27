import { describe, expect, it } from 'vitest'
import { closedScore, openedScore } from './choir-staves'
import { readDraft, writeDraft, type Draft } from './draft'
import { groupsOf, playersOf } from './players'

const men: Draft = {
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [
      { name: 'Tenor 1', clef: 'treble-8vb', notes: 'E4/2 F4/2' },
      { name: 'Tenor 2', clef: 'treble-8vb', notes: 'C4/4' },
      { name: 'Baritone', clef: 'bass', notes: 'G3/4' },
      { name: 'Bass', clef: 'bass', notes: 'C3/2 F2/2' },
    ],
    leadSheet: true,
  }),
  spans: [{ kind: 'slur', layer: 'staff3', from: 0, to: 2 * 10080 }],
}
const word = (text: string) => [{ text, hyphen: false, held: 0 }]
const sung: Draft = {
  ...men,
  spans: [],
  staves: men.staves.map((staff) => ({
    ...staff,
    notes: staff.notes.map((n) => ({ ...n, lyrics: word(n.startTick === 0 ? 'Doam' : 'ne') })),
  })),
}
const texts = (draft: Draft) =>
  draft.staves.map((staff) => staff.notes.map((n) => n.lyrics?.[0]?.text))

describe('an open score merged into a closed one', () => {
  const closed = closedScore(men)

  it('puts the voices two to a staff, keeping every note', () => {
    expect(closed.staves.map(({ name, clef }) => ({ name, clef }))).toEqual([
      { name: 'Tenor 1, Tenor 2', clef: 'treble-8vb' },
      { name: 'Baritone, Bass', clef: 'bass' },
    ])
    expect(writeDraft(closed).staves?.map((staff) => staff.notes)).toEqual([
      'E4/2 v2:C4/4@1 F4/2',
      'G3/4 v2:C3/2@1 v2:F2/2@3',
    ])
    expect(closed.spans).toEqual([
      { kind: 'slur', layer: 'staff1', voice: 2, from: 0, to: 2 * 10080 },
    ])
    expect(playersOf(closed).map((player) => player.name)).toEqual([
      'Tenor 1, Tenor 2',
      'Baritone, Bass',
    ])
  })

  it('opens again into the same four staves', () => {
    const open = openedScore(closed)
    expect(open.staves).toEqual(men.staves)
    expect(open.spans).toEqual(men.spans)
    expect(playersOf(open).map((player) => player.name)).toEqual(
      men.staves.map((staff) => staff.name),
    )
    expect(groupsOf(open)[0]?.players).toHaveLength(4)
    expect(closedScore(open).staves).toEqual(closed.staves)
  })

  it('writes shared words once, and gives each voice its words back', () => {
    const shared = closedScore(sung)
    expect(texts(shared)[0]).toEqual(['Doam', undefined, 'ne'])
    expect(texts(openedScore(shared))).toEqual(texts(sung))
  })

  it('leaves a score with nothing to merge or open as it is', () => {
    expect(closedScore(closed)).toBe(closed)
    expect(openedScore(men)).toBe(men)
  })
})
