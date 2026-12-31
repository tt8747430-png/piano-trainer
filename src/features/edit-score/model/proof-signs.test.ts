import { expect, it } from 'vitest'
import { barTicks, type HairpinForm } from '@piano/music'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { proofread } from './proofread'

const BAR = barTicks('4/4')
const MUSIC: PieceMusic = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: [] }

const found = (music: Partial<PieceMusic>, hairpin?: readonly [HairpinForm, number, number]) => {
  const draft = readDraft({ ...MUSIC, ...music })
  const spans = hairpin
    ? [
        {
          kind: 'hairpin' as const,
          form: hairpin[0],
          from: hairpin[1] * BAR,
          to: hairpin[2] * BAR,
          layer: 'rh' as const,
        },
      ]
    : []
  return proofread({ ...draft, spans }).map(({ kind, layer, at }) =>
    [kind, layer, at / BAR + 1].filter(Boolean).join(' '),
  )
}

const LH = 'C3/4 | C3/4 | C3/4 | C3/4'

it.each<[string, string, string[]]>([
  ['another key', 'C {key=G} G D G', []],
  ['the key in force again', 'C {key=G} G {key=G} D G', ['sameKey 3']],
  ['the relative minor', 'C {key=Am} Am E Am', []],
  ['the first key again after another', 'C {key=G} G {key=C} C C', []],
  ['the key a repeat comes back to', '{key=G} G |: {key=G} G {key=A} A :| A', []],
  ['the time in force again', 'C {meter=4/4} G D G', ['sameTime 2']],
  ['the time in force as another sign', 'C {meter=4/4 symbol=common} G D G', []],
  ['the time in force again, hidden', 'C {meter=4/4 hidden} G D G', []],
  ['the tempo in force again', 'C {tempo=80} G D G', ['sameTempo 2']],
  ['the same speed under another word', 'C {tempo=80 word=allegro} G D G', []],
  ['another tempo', 'C {tempo=90} G D G', []],
  ['the tempo again after a repeat', 'C :| {tempo=80} G D G', []],
])('reads %s', (_, line, issues) => {
  expect(found({ lines: [`{verse} ${line}`] })).toEqual(issues)
})

it.each<[string, string, string[]]>([
  ['another clef and back', 'C5/4 | clef:bass C3/4 | clef:treble C5/4 | C5/4', []],
  ['the clef in force again', 'C5/4 | clef:bass C3/4 | clef:bass C3/4 | C3/4', ['sameClef rh 3']],
])('reads %s', (_, rh, issues) => {
  expect(found({ lines: ['{verse} C C C C'], hands: { rh, lh: LH } })).toEqual(issues)
})

it('lets the tempo stand again after a ritardando', () => {
  const rh = 'C5/4 | C5/4[rit] | C5/4 | C5/4'
  expect(found({ lines: ['{verse} C C {tempo=80} C C'], hands: { rh, lh: LH } })).toEqual([])
})

it.each<[string, string, string, string[]]>([
  ['no dynamics', 'C C C C', 'C5/4 | C5/4 | C5/4 | C5/4', []],
  ['a dynamic given again', 'C C C C', 'C5/4[p] | C5/4 | C5/4[p] | C5/4', ['sameDynamic rh 3']],
  ['another dynamic between', 'C C C C', 'C5/4[p] | C5/4[f] | C5/4[p] | C5/4', []],
  ['the same force on each accent', 'C C C C', 'C5/4[p] | C5/4[sfz] | C5/4[sfz] | C5/4[p]', []],
  ['the same dynamic after a double barline', 'C C || C C', 'C5/4[p] | C5/4 | C5/4[p] | C5/4', []],
  ['the same dynamic after a repeat', 'C C :| C C', 'C5/4[p] | C5/4 | C5/4[p] | C5/4', []],
  ['the same dynamic after a bar’s rest', 'C C C C', 'C5/4[p] | r/4 | C5/4[p] | C5/4', []],
  ['the same dynamic with a new character', 'C C C C', 'C5/4[p] | C5/4[p,dolce] | C5/4 | C5/4', []],
  ['dynamics that start late', 'C C C C', 'C5/4 | C5/4[p] | C5/4 | C5/4', ['noDynamic rh 1']],
  ['nothing but accents', 'C C C C', 'C5/4 | C5/4[sfz] | C5/4 | C5/4', []],
])('reads %s', (_, line, rh, issues) => {
  expect(found({ lines: [`{verse} ${line}`], hands: { rh, lh: LH } })).toEqual(issues)
})

it('starts a new section with the same dynamic', () => {
  const rh = 'C5/4[p] | C5/4 | C5/4[p] | C5/4'
  expect(found({ lines: ['{verse} C C', '{chorus} C C'], hands: { rh, lh: LH } })).toEqual([])
})

it.each<[string, readonly [HairpinForm, number, number], string[]]>([
  ['after a hairpin', ['cresc', 1, 2], []],
  ['with the hairpin only after it', ['cresc', 2, 3], ['sameDynamic rh 3']],
])('reads the same dynamic %s', (_, hairpin, issues) => {
  const rh = 'C5/4[p] | C5/4 | C5/4[p] | C5/4'
  expect(found({ lines: ['{verse} C C C C'], hands: { rh, lh: LH } }, hairpin)).toEqual(issues)
})

it('reads the two hands as one instrument, and every other staff by itself', () => {
  const lines = ['{verse} C C C C']
  const rh = 'C5/4[p] | C5/4 | C5/4 | C5/4'
  const lh = 'C3/4 | C3/4[f] | C3/4 | C3/4'
  expect(found({ lines, hands: { rh, lh } })).toEqual([])
  const staves = [
    { name: 'Violin', notes: 'C5/4[p] | C5/4 | C5/4 | C5/4' },
    { name: 'Cello', notes: 'C4/4 | C4/4[f] | C4/4 | C4/4' },
  ]
  expect(found({ lines, staves, leadSheet: true })).toEqual(['noDynamic staff1 1'])
})
