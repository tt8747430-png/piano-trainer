import { expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import type { PieceMusic } from './music'
import { savedMusic } from './flows'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION } from './store'

const slur = (bar: number) => ({
  kind: 'slur' as const,
  from: { bar: 1, beat: '0' },
  to: { bar, beat: '1' },
})
const GOOD = slur(2)
const PAST_THE_END = slur(9)

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [
    { name: 'Flute', notes: 'C5/4 | D5/4' },
    { name: 'Cello', notes: 'C3/4 | D3/4' },
  ],
  hands: { rh: 'C5/4 | D5/4', lh: 'C3/4 | D3/4' },
}

const UNREAD = `${PIECES_STORAGE_KEY}.v${PIECES_VERSION}.unread`

function reopened(spans: readonly unknown[]) {
  const [flute, cello] = MUSIC.staves ?? []
  const [flow] = savedMusic(MUSIC).flows
  const song = {
    id: 'song-1',
    title: 'Duet',
    added: '2026-01-01T00:00:00.000Z',
    flows: [
      {
        ...flow,
        music: {
          ...flow?.music,
          staves: [
            { ...flute, spans: [GOOD] },
            { ...cello, spans },
          ],
          handSpans: { rh: spans, lh: [GOOD] },
        },
      },
    ],
  }
  const storage = createMemoryStorage()
  storage.setItem(
    PIECES_STORAGE_KEY,
    JSON.stringify({ state: { songs: [song] }, version: PIECES_VERSION }),
  )
  const [read] = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState().songs
  return { song, read, aside: storage.getItem(UNREAD) }
}

it.each([
  ['past the end of the music', PAST_THE_END],
  ['of a kind unknown', { ...GOOD, kind: 'wave' }],
])('a slur %s goes alone, and the song as it was is set aside', (_what, broken) => {
  const { song, read, aside } = reopened([GOOD, broken])
  expect(read?.staves?.map((staff) => staff.spans)).toEqual([[GOOD], [GOOD]])
  expect(read?.handSpans).toEqual({ rh: [GOOD], lh: [GOOD] })
  expect(JSON.parse(aside ?? 'null')).toEqual([{ songs: [song] }])
})

it('sets nothing aside when every slur has its place', () => {
  expect(reopened([GOOD]).aside).toBeNull()
})
