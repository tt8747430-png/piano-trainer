import { describe, expect, it } from 'vitest'
import { flowCasts, focusFlow, flowOf, type PieceMusic } from '@/entities/piece'
import { note } from '@/shared/lib/music'
import { transposedMusic } from './transposed-music'

const WHOLE = { key: true, chords: true }

const SONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G'],
  staves: [{ notes: 'C5/4 | D5/4' }],
}

const SUITE: PieceMusic = {
  ...SONG,
  flow: {
    id: 'f1',
    before: [],
    after: [{ id: 'f2', music: { ...SONG, key: 'G', lines: ['{verse} G D'] } }],
  },
}

describe('a song in the key it is played in', () => {
  it('moves the key, the chords and the notes', () => {
    const music = transposedMusic(SONG, -3, WHOLE)
    expect(music.key).toBe('A')
    expect(music.lines).toEqual(['{verse} A E'])
    expect(music.staves?.[0]?.notes).toBe('A4/4 | B4/4')
  })

  it('moves every movement and stays on the one shown', () => {
    const music = transposedMusic(focusFlow(SUITE, 'f2'), 2, WHOLE)
    expect(flowOf(music).id).toBe('f2')
    expect(flowCasts(music).map(({ id }) => focusFlow(music, id).key)).toEqual(['D', 'A'])
  })

  it('writes the key under the name chosen for it', () => {
    const music = transposedMusic(
      { ...SONG, key: 'G', lines: ['{verse} G D'] },
      -1,
      WHOLE,
      note('G', -1),
    )
    expect(music.key).toBe('Gb')
    expect(music.lines).toEqual(['{verse} G♭ D♭'])
  })

  it('leaves the chord symbols where the learner keeps them', () => {
    expect(transposedMusic(SONG, 2, { key: true, chords: false }).lines).toEqual(['{verse} C G'])
  })

  it('leaves a song in its own key as it is', () => {
    expect(transposedMusic(SONG, 0, WHOLE)).toBe(SONG)
  })
})
