import { describe, expect, it } from 'vitest'
import {
  addFlow,
  deleteFlow,
  flowCasts,
  flowOf,
  focusFlow,
  moveFlow,
  readSavedMusic,
  renameFlow,
  savedMusic,
  savedPiece,
  setFlowPlayers,
  songFlows,
} from './flows'
import { readDraft, writeDraft } from './draft'
import { splitFlow } from './flow-edits'
import type { PieceMusic } from './music'
import { musicOfSaved } from './saved-music'
import type { ChartPiece } from './types'

const ONE: PieceMusic = {
  title: 'Suite',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G', '{chorus} {key=G} {meter=3/4} G D'],
  staves: [{ name: 'Flute', notes: 'C5/4 | G4/4 | B4/3 | A4/3' }],
}

const TWO = splitFlow(ONE, 2)

describe('a song’s movements', () => {
  it('a song of one movement is its music, with nothing more held', () => {
    const { title: _title, ...music } = ONE
    expect(songFlows(ONE)).toEqual([{ id: 'f1', music }])
    expect(ONE.flow).toBeUndefined()
    expect(readSavedMusic(savedMusic(ONE))).toEqual(ONE)
  })

  it('splits the movement at a bar, showing the new one, its key and meter in force there', () => {
    expect(flowCasts(TWO)).toEqual([{ id: 'f1' }, { id: 'f2' }])
    expect(flowOf(TWO).id).toBe('f2')
    expect(TWO).toMatchObject({
      key: 'G',
      meter: '3/4',
      lines: ['{chorus} G D'],
      staves: [{ name: 'Flute', notes: 'B4/3 | A4/3' }],
      title: 'Suite',
    })
    expect(focusFlow(TWO, 'f1')).toMatchObject({ key: 'C', lines: ['{verse} C G'] })
  })

  it('saves every movement and reads them back, showing the first', () => {
    const saved = savedMusic(TWO)
    expect(saved.flows.map((flow) => flow.id)).toEqual(['f1', 'f2'])
    expect(saved).not.toHaveProperty('lines')
    expect(readSavedMusic(saved)).toEqual(focusFlow(TWO, 'f1'))
  })

  it('adds, renames, moves and deletes movements', () => {
    const added = addFlow(focusFlow(TWO, 'f1'))
    expect(flowCasts(added).map((cast) => cast.id)).toEqual(['f1', 'f3', 'f2'])
    expect(added).toMatchObject({
      key: 'C',
      lines: ['{verse} _'],
      staves: [{ name: 'Flute', notes: '' }],
    })
    expect(musicOfSaved(JSON.parse(JSON.stringify(savedMusic(added))))).toEqual(
      focusFlow(added, 'f1'),
    )
    const named = renameFlow(added, 'f2', '  Finale ')
    expect(flowCasts(named)[2]).toEqual({ id: 'f2', title: 'Finale' })
    expect(flowCasts(renameFlow(named, 'f2', ' '))[2]).toEqual({ id: 'f2' })
    const moved = moveFlow(named, 'f2', -1)
    expect(flowCasts(moved).map((cast) => cast.id)).toEqual(['f1', 'f2', 'f3'])
    expect(flowOf(moved).id).toBe('f3')
    const deleted = deleteFlow(moved, 'f3')
    expect(flowCasts(deleted).map((cast) => cast.id)).toEqual(['f1', 'f2'])
    expect(flowOf(deleted).id).toBe('f2')
    expect(deleteFlow(ONE, 'f1')).toBe(ONE)
  })

  it('writes a catalog song with its movements and its versions as their changes', () => {
    const piece: ChartPiece = {
      id: 'suite',
      kind: 'song',
      ...TWO,
      title: 'Suite',
      versions: [
        {
          id: 'easy',
          name: { en: 'Easy', ru: 'Лёгкая' },
          changes: { flows: { f1: { set: { tempo: 60 } } } },
        },
      ],
    }
    const body = savedPiece(piece)
    expect(body).toMatchObject({ id: 'suite', kind: 'song', title: 'Suite' })
    expect(body).not.toHaveProperty('key')
    expect(body).not.toHaveProperty('flow')
    expect(body.flows).toHaveLength(2)
    expect(body.versions).toEqual(piece.versions)
  })
})

describe('who plays in a movement', () => {
  const duo: PieceMusic = {
    ...TWO,
    leadSheet: true,
    staves: [
      { name: 'Flute', notes: 'C5/4 | G4/4 | B4/3 | A4/3' },
      { name: 'Violin', notes: 'C5/4 | G4/4 | B4/3 | A4/3' },
    ],
    players: [
      { id: 'fl', kind: 'solo', instruments: [{ instrument: 'other', staves: ['staff0'] }] },
      { id: 'vn', kind: 'solo', instruments: [{ instrument: 'other', staves: ['staff1'] }] },
    ],
  }

  it('keeps the players named for one movement, as Dorico ticks players in a flow', () => {
    const music = setFlowPlayers(duo, flowOf(duo).id, ['vn', 'nobody'])
    expect(flowOf(music).players).toEqual(['vn'])
  })

  it('forgets the list when everyone or no one is named', () => {
    const one = setFlowPlayers(duo, flowOf(duo).id, ['vn'])
    expect(flowOf(setFlowPlayers(one, flowOf(one).id, ['fl', 'vn'])).players).toBeUndefined()
    expect(flowOf(setFlowPlayers(one, flowOf(one).id, [])).players).toBeUndefined()
  })
})

it.each([
  ['a slur', 'slur', { bar: 2, beat: '0' }, { bar: 2, beat: '2' }],
  ['a slur from the last note', 'slur', { bar: 2, beat: '2' }, undefined],
  ['a tie', 'tie', { bar: 2, beat: '2' }, undefined],
] as const)('ends %s on a note of its own movement when it is split', (_name, kind, from, to) => {
  const song: PieceMusic = {
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C C C'],
    staves: [
      {
        notes: 'C5/4 | D5/2 G5/2 | G5/2 E5/2 | A5/4',
        spans: [{ kind, from, to: { bar: 3, beat: '0' } }],
      },
    ],
  }
  const [first] = songFlows(splitFlow(song, 2))
  expect(first?.music.staves?.[0]?.spans).toEqual(to && [{ kind, from, to }])
})

it('ends a slur that crossed to the other staff on its own staff when it is split', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C C'],
    hands: { rh: 'C5/2 D5/2 | r/4', lh: 'C3/4 | G3/4' },
  })
  const crossing = {
    kind: 'slur',
    layer: 'rh',
    from: 0,
    to: 40320,
    endsOn: 'below',
    endVoice: 2,
  } as const
  const [first] = songFlows(splitFlow(writeDraft({ ...draft, spans: [crossing] }), 1))
  expect(first && readDraft(first.music).spans).toEqual([
    { kind: 'slur', layer: 'rh', from: 0, to: 20160 },
  ])
})
