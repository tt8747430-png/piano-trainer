import { describe, expect, it } from 'vitest'
import { canCloseScore, canOpenScore, choirSplit, closedScore, openedScore } from './choir-staves'
import { readDraft, writeDraft, type Draft } from './draft'
import { addFlow, flowCasts, flowOf, focusFlow, setFlowPlayers } from './flows'
import type { PieceMusic } from './music'
import { castStaves, groupsOf, playersOf } from './players'
import type { PieceStaff } from './types'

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

  it('leaves a score with nothing to merge or open as it is, and says so', () => {
    expect(closedScore(closed)).toBe(closed)
    expect(openedScore(men)).toBe(men)
    expect([men, closed].map(canCloseScore)).toEqual([true, false])
    expect([men, closed].map(canOpenScore)).toEqual([false, true])
  })

  it('keeps a slur from one voice to the next', () => {
    const across: Draft = {
      ...men,
      spans: [{ kind: 'slur', layer: 'staff2', from: 0, to: 2 * 10080, endsOn: 'below' }],
    }
    const merged = closedScore(across)
    expect(merged.spans).toEqual([
      { kind: 'slur', layer: 'staff1', from: 0, to: 2 * 10080, endVoice: 2 },
    ])
    expect(openedScore(merged).spans).toEqual(across.spans)
  })
})

const scoreOf = (staves: readonly PieceStaff[], spans: Draft['spans'] = []): Draft => ({
  ...readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    staves,
    leadSheet: true,
  }),
  spans,
})
const written = (draft: Draft) => writeDraft(draft).staves?.map((staff) => staff.notes)

describe('a staff with more voices than names', () => {
  const extra = 'C5/4 v2:E4/4@1 v3:G4/4@1 v3:A4/4@5'

  it.each([
    ['split', openedScore],
    ['imported', choirSplit],
  ])('keeps the others as a second voice when %s', (_how, split) => {
    expect(written(split(scoreOf([{ name: 'Soprano, Alto', notes: extra }])))).toEqual([
      'C5/4 v2:G4/4@1 v2:A4/4@5',
      'E4/4',
    ])
  })

  it('stays closed when its names are no pair of voices', () => {
    const closed = scoreOf([{ name: 'Tenor 1, Tenor 2', notes: extra }])
    const sung: Draft = {
      ...closed,
      staves: closed.staves.map((staff) => ({
        ...staff,
        notes: staff.notes.map((n) => ({ ...n, lyrics: word('la') })),
      })),
    }
    expect(openedScore(sung)).toBe(sung)
  })
})

describe('a slur when a closed staff is split', () => {
  const choir: PieceStaff = { name: 'Soprano, Alto', notes: 'C5/4 v2:E4/4@1' }
  const organ: PieceStaff = { name: 'Organ', notes: 'C5/4 D5/4' }
  const viola: PieceStaff = { name: 'Viola', notes: 'C4/4 D4/4' }
  const slur = { kind: 'slur', from: 0, to: 4 * 10080 } as const

  it.each<[string, readonly PieceStaff[], Draft['spans'], Draft['spans']]>([
    [
      'from the organ to the soprano goes, and the next one stays the viola’s',
      [choir, organ, viola],
      [
        { ...slur, layer: 'staff1', endsOn: 'above' },
        { ...slur, layer: 'staff2' },
      ],
      [{ ...slur, layer: 'staff3' }],
    ],
    [
      'from the organ to the alto still reaches it',
      [choir, organ],
      [{ ...slur, layer: 'staff1', endsOn: 'above', endVoice: 2 }],
      [{ ...slur, layer: 'staff2', endsOn: 'above' }],
    ],
    [
      'from the alto to the organ still reaches it',
      [choir, organ],
      [{ ...slur, layer: 'staff0', voice: 2, endsOn: 'below', endVoice: 1 }],
      [{ ...slur, layer: 'staff1', endsOn: 'below' }],
    ],
  ])('%s', (_what, staves, spans, after) => {
    expect(openedScore(scoreOf(staves, spans)).spans).toEqual(after)
  })
})

describe('shared words under a slur', () => {
  const sungTo = (words: readonly (readonly [string, number] | null)[], spans: Draft['spans']) => {
    const open = scoreOf(
      [
        { name: 'Soprano', notes: 'C5/1 D5/1 E5/1 F5/1' },
        { name: 'Alto', notes: 'A4/1 B4/1 C5/1 D5/1' },
      ],
      spans,
    )
    const lower = ['one', 'two', 'three', 'four']
    return {
      ...open,
      staves: open.staves.map((staff, place) => ({
        ...staff,
        notes: staff.notes.map((n, at) => {
          const [text, held] = (place === 0 ? words[at] : [lower[at] ?? '', 0]) ?? []
          return text === undefined
            ? n
            : { ...n, lyrics: [{ text, hyphen: false, held: held ?? 0 }] }
        }),
      })),
    }
  }

  it.each<[string, readonly (readonly [string, number] | null)[]]>([
    [
      'come back to each note of a phrase',
      [
        ['one', 0],
        ['two', 0],
        ['three', 0],
        ['four', 0],
      ],
    ],
    ['leave the notes a syllable is held over', [['one', 2], null, null, ['four', 0]]],
  ])('%s', (_what, words) => {
    const open = sungTo(words, [{ kind: 'slur', layer: 'staff0', from: 0, to: 3 * 10080 }])
    expect(texts(openedScore(closedScore(open)))).toEqual(texts(open))
  })
})

const opensAndCloses: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [
    { name: 'Soprano, Alto', notes: 'C5/4 v2:E4/4@1' },
    { name: 'Tenor, Bass', clef: 'bass', notes: 'G3/4 v2:C3/4@1' },
    { name: 'Violin', notes: 'C5/4' },
  ],
}

it('the piano keeps its place among the staves when the score is opened and closed', () => {
  const open = openedScore(readDraft({ ...opensAndCloses, pianoAt: 2 }))
  expect(castStaves(open)).toEqual([
    'staff0',
    'staff1',
    'staff2',
    'staff3',
    'treble',
    'bass',
    'staff4',
  ])
  expect(castStaves(closedScore(open))).toEqual(['staff0', 'staff1', 'treble', 'bass', 'staff2'])
})

describe('a choir score of two movements, opened and closed', () => {
  const second: PieceMusic = {
    ...addFlow(opensAndCloses),
    staves: [
      { name: 'Soprano, Alto', notes: 'D5/4 v2:F4/4@1 v3:B4/4@1' },
      { name: 'Tenor, Bass', clef: 'bass', notes: 'A3/4 v2:D3/4@1' },
      { name: 'Violin', notes: 'D5/4' },
    ],
    lyrics: ['one'],
    words: [{ on: 1, voice: 2, verses: ['low'] }],
  }
  const later = flowOf(second).id
  const open = openedScore(readDraft(focusFlow(second, 'f1')))
  const shown = (draft: Draft) => readDraft(focusFlow(writeDraft(draft), later))

  it('has the same staves in both, with every voice and its words', () => {
    const music = shown(open)
    expect(written(music)).toEqual(['D5/4 v2:B4/4@1', 'F4/4', 'A3/4', 'D3/4', 'D5/4'])
    expect(music.staves.map(({ name, clef }) => ({ name, clef }))).toEqual(
      open.staves.map(({ name, clef }) => ({ name, clef })),
    )
    expect(texts(music)[3]).toEqual(['low'])
  })

  it('closes again in both, but never a staff that has two voices in one of them', () => {
    const closed = closedScore(open)
    expect(closed.staves).toHaveLength(4)
    expect(written(shown(closed))).toEqual(['D5/4 v2:B4/4@1', 'F4/4', 'A3/4 v2:D3/4@1', 'D5/4'])
  })

  it('lets every singer of a divided staff sing where the staff did', () => {
    const chosen = setFlowPlayers(focusFlow(second, 'f1'), later, ['staff0'])
    const next = writeDraft(openedScore(readDraft(chosen)))
    const names = playersOf(next)
      .filter((player) => flowCasts(next)[1]?.players?.includes(player.id))
      .map((player) => player.name)
    expect(names).toEqual(open.staves.slice(0, 2).map((staff) => staff.name))
  })
})
