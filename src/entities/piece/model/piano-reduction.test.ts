import { expect, it } from 'vitest'
import { closedScore } from './choir-staves'
import { readDraft, writeDraft, type Draft } from './draft'
import { canReduceToPiano, pianoReduction } from './piano-reduction'
import { playersOf } from './players'

const men = (tenor2: string) =>
  readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [
      { name: 'Tenor 1', clef: 'treble-8vb', notes: 'E4/2 F4/2' },
      { name: 'Tenor 2', clef: 'treble-8vb', notes: tenor2 },
      { name: 'Baritone', clef: 'bass', notes: 'G3/4' },
      { name: 'Bass', clef: 'bass', notes: 'C3/2 F2/2' },
    ],
    leadSheet: true,
  })
const hands = (draft: ReturnType<typeof men>) => {
  const written = writeDraft(draft).hands
  return [written?.rh, written?.lh]
}

it('gives the upper voices to the right hand and the lower ones to the left', () => {
  const reduced = pianoReduction(men('C4/2 D4/2'))
  expect(hands(reduced)).toEqual(['C4+E4/2 D4+F4/2', 'G3/4 v2:C3/2@1 v2:F2/2@3'])
  expect(reduced.leadSheet).toBe(false)
  expect(playersOf(reduced)).toHaveLength(5)
})

it.each([
  ['of one length', 'E4/2 D4/2', 'E4/2 D4+F4/2'],
  ['whose shorter note is written first', 'E4/4', 'r/2 F4/2 v2:E4/4@1'],
])('writes a unison %s once', (_what, tenor2, upper) => {
  expect(hands(pianoReduction(men(tenor2)))[0]).toBe(upper)
})

it('reads a closed score alike', () => {
  const open = men('C4/2 D4/2')
  expect(hands(pianoReduction(closedScore(open)))).toEqual(hands(pianoReduction(open)))
})

it('leaves a piano part that has notes, and a score with no choir, and says so', () => {
  const reduced = pianoReduction(men('C4/4'))
  expect(pianoReduction(reduced)).toBe(reduced)
  const solo = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C'],
    staves: [{ name: 'Flute', notes: 'C5/4' }],
    leadSheet: true,
  })
  expect(pianoReduction(solo)).toBe(solo)
  expect([men('C4/4'), reduced, solo].map(canReduceToPiano)).toEqual([true, false, false])
})

it('drops the marks of the hidden piano part it replaces', () => {
  const draft = men('C4/2 D4/2')
  const [first] = draft.staves
  const marked: Draft = {
    ...draft,
    pedal: [{ tick: 0, kind: 'down' }],
    ossia: { rh: first?.notes ?? [] },
    rests: [
      { layer: 'rh', startTick: 0, durationTicks: 10080, marks: {} },
      { layer: 'staff1', startTick: 0, durationTicks: 10080, marks: {} },
    ],
  }
  const reduced = pianoReduction(marked)
  expect(reduced.pedal).toEqual([])
  expect(reduced.ossia).toBeUndefined()
  expect(reduced.rests.map((rest) => rest.layer)).toEqual(['staff1'])
})
