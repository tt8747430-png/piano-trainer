import { describe, expect, it } from 'vitest'
import { layoutWordsOfMusic } from './layout-words-step'
import { sharedMusicInBars } from './sections-step'
import { historyLayoutsInBarsAndSystems, layoutsInBarsAndSystems } from './steps'

const SONG = { key: 'C', meter: '4/4', tempo: 80, lines: ['{verse} C F'] } as const

describe('the step that names bar numbers, the last system and beaming by time signature', () => {
  it('renames the layout fields in every layout and the beaming in the notation', () => {
    const body = {
      ...SONG,
      notation: { beams: 'meter', accidentals: 'every' },
      layouts: {
        score: { measureNumbers: 'every', lastLine: 'always', staffSize: 6 },
        parts: { piano: { measureNumbers: 'none' } },
        custom: [{ id: 'c', format: { lastLine: 'never' } }],
      },
      versions: [{ id: 'v', music: { ...SONG, notation: { beams: 'meter' } } }],
    }
    expect(layoutWordsOfMusic(body)).toStrictEqual({
      ...SONG,
      notation: { beams: 'timeSignature', accidentals: 'every' },
      layouts: {
        score: { barNumbers: 'every', lastSystem: 'always', staffSize: 6 },
        parts: { piano: { barNumbers: 'none' } },
        custom: [{ id: 'c', format: { lastSystem: 'never' } }],
      },
      versions: [{ id: 'v', music: { ...SONG, notation: { beams: 'timeSignature' } } }],
    })
  })

  it('keeps beaming by beat and a song with no layout as they are', () => {
    expect(layoutWordsOfMusic({ ...SONG, notation: { beams: 'beat' } })).toStrictEqual({
      ...SONG,
      notation: { beams: 'beat' },
    })
    expect(layoutWordsOfMusic(SONG)).toStrictEqual(SONG)
  })

  it('moves saved songs, their versions and the layout for new songs', () => {
    const music = { ...SONG, layouts: { score: { measureNumbers: 'five' } } }
    expect(
      layoutsInBarsAndSystems({
        versions: { bz1: music },
        songs: [{ id: 'song-1', ...music }],
        songVersions: { bz1: { list: [{ id: 'v', music }] } },
        newLayout: { format: { lastLine: 'never' }, notation: { beams: 'meter' } },
      }),
    ).toStrictEqual({
      versions: { bz1: { ...SONG, layouts: { score: { barNumbers: 'five' } } } },
      songs: [{ id: 'song-1', ...SONG, layouts: { score: { barNumbers: 'five' } } }],
      songVersions: {
        bz1: {
          list: [{ id: 'v', music: { ...SONG, layouts: { score: { barNumbers: 'five' } } } }],
        },
      },
      newLayout: { format: { lastSystem: 'never' }, notation: { beams: 'timeSignature' } },
    })
    expect(layoutsInBarsAndSystems('broken')).toBe('broken')
  })

  it('moves the songs kept in the history', () => {
    expect(
      historyLayoutsInBarsAndSystems({
        moments: { bz1: [{ at: 1, music: { ...SONG, notation: { beams: 'meter' } } }] },
      }),
    ).toStrictEqual({
      moments: { bz1: [{ at: 1, music: { ...SONG, notation: { beams: 'timeSignature' } } }] },
    })
  })

  it('runs on shared songs read from before the step', () => {
    expect(
      sharedMusicInBars({ ...SONG, layouts: { score: { measureNumbers: 'ten' } } }),
    ).toMatchObject({ layouts: { score: { barNumbers: 'ten' } } })
  })
})
