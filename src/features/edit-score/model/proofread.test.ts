import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type Draft, type PieceMusic } from '@/entities/piece'
import { proofread } from './proofread'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C'],
}
const found = (music: Partial<PieceMusic>) =>
  proofread(readDraft({ ...MUSIC, ...music })).map(({ kind, layer }) =>
    layer ? `${kind} ${layer}` : kind,
  )

it.each<[string, string, string[]]>([
  ['a minor tenth', 'C4+Eb5/4', []],
  ['two octaves in one hand', 'C4+C6/4', ['tooWide rh']],
  ['two octaves rolled', 'C4+C6/4[arp]', []],
  ['six notes in one hand', 'C4+D4+E4+F4+G4+A4/4', ['tooMany rh']],
])('reads %s', (_, rh, issues) => {
  expect(found({ lines: ['{verse} C'], hands: { rh, lh: 'C3/4' } })).toEqual(issues)
})

it('finds the notes a voice cannot sing', () => {
  const staves = [{ name: 'Soprano', notes: 'C3/1 C5/1 C7/2' }]
  expect(found({ lines: ['{verse} C'], staves, leadSheet: true })).toEqual([
    'tooLow staff0',
    'tooHigh staff0',
  ])
})

it('reads a chord on a melody staff as one hand’s, and each voice by itself', () => {
  const melody = (notes: string) =>
    found({ lines: ['{verse} C'], staves: [{ name: 'Melody', notes }], leadSheet: true })
  expect(melody('C4+C6/4')).toEqual(['tooWide staff0'])
  expect(melody('C6/4 v2:C4/4@1')).toEqual([])
})

const withBars = (beats: readonly number[]): Draft => {
  const draft = readDraft(MUSIC)
  return {
    ...draft,
    sections: draft.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) =>
        system.map((bar, i) => ({ ...bar, ticks: (beats[i] ?? 4) * TICKS_PER_BEAT })),
      ),
    })),
  }
}

it.each<[string, number[], string[]]>([
  ['bars as long as the time signature', [4, 4, 4, 4], []],
  ['a longer and a shorter bar', [4, 6, 4, 3], ['barLong', 'barShort']],
  ['an upbeat and the last bar that answers it', [1, 4, 4, 3], []],
  ['a bar divided by a repeat', [4, 1, 3, 4], []],
])('reads %s', (_, beats, issues) => {
  expect(proofread(withBars(beats)).map(({ kind }) => kind)).toEqual(issues)
})

it('leaves notes of cue size to whoever plays them', () => {
  const staves = [{ name: 'Soprano', notes: 'C3/4[cue] | C3/4' }]
  expect(found({ lines: ['{verse} C F'], staves, leadSheet: true })).toEqual(['tooLow staff0'])
})

describe('bars of the wrong length', () => {
  const shortened = (line: string, short: readonly [bar: number, beats: number][]) => {
    const draft = readDraft({ ...MUSIC, lines: [`{verse} ${line}`] })
    const beats = new Map(short)
    const first = draft.sections[0]
    if (!first) return []
    let bar = -1
    const systems = first.systems.map((system) =>
      system.map((each) => {
        bar += 1
        return { ...each, ticks: (beats.get(bar) ?? each.ticks / TICKS_PER_BEAT) * TICKS_PER_BEAT }
      }),
    )
    return proofread({ ...draft, sections: [{ ...first, systems }] })
      .filter(({ kind }) => kind === 'barShort' || kind === 'barLong')
      .map(({ kind, at }) => `${kind} ${at / TICKS_PER_BEAT}`)
  }

  it.each<[string, string, [number, number][], string[]]>([
    [
      'a bar that the upbeat completes at a repeat',
      '|: C F G C :| F G C',
      [
        [0, 1],
        [3, 3],
      ],
      [],
    ],
    [
      'a short first bar after the upbeat',
      'C F G C',
      [
        [0, 1],
        [1, 3],
      ],
      ['barShort 1'],
    ],
    [
      'a last bar that the upbeat completes',
      'C F G C',
      [
        [0, 1],
        [3, 3],
      ],
      [],
    ],
    ['a short bar in the middle', 'C F G C', [[1, 3]], ['barShort 4']],
  ])('%s', (_what, line, short, expected) => {
    expect(shortened(line, short)).toEqual(expected)
  })
})
