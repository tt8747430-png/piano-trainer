// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import type { PieceMusic } from './music'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION } from './store'
import { savedIn } from '@/shared/test/saved'
import { TICKS_PER_BEAT } from '@/shared/lib/music'

const restored = (state: unknown, version = PIECES_VERSION) => {
  const storage = createMemoryStorage()
  storage.setItem(PIECES_STORAGE_KEY, JSON.stringify({ state, version }))
  return createPiecesStore({ storage, otherTabs: new EventTarget() }).getState()
}

const MUSIC: PieceMusic = {
  key: 'Bm',
  meter: '12/8',
  tempo: 56,
  pattern: 'r1',
  sections: [{ kind: 'verse', n: 1, lines: ['Bm A G-Em F#7'] }],
  staves: [{ notes: 'B4/4' }],
  hands: { lh: 'B2/4 | - | - | -' },
}
const SONG = { id: 'my-1', title: 'Morning', added: '2026-11-01T09:00:00.000Z', ...MUSIC }

describe('createPiecesStore', () => {
  it('starts with no versions and no songs, and saves under pt-pieces', () => {
    const storage = createMemoryStorage()
    const store = createPiecesStore({ storage, otherTabs: new EventTarget() })
    expect(store.getState()).toEqual({
      versions: {},
      songs: [],
      nextSong: 1,
      annotations: {},
      recordingSync: {},
      songVersions: {},
    })
    store.setState({ versions: { bz1: MUSIC } })
    expect(JSON.parse(savedIn(storage, 'pt-pieces') ?? 'null')).toEqual({
      state: {
        versions: { bz1: MUSIC },
        songs: [],
        nextSong: 1,
        annotations: {},
        recordingSync: {},
        songVersions: {},
      },
      version: PIECES_VERSION,
    })
  })

  it('restores what was saved', () => {
    const saved = {
      versions: { bz1: MUSIC },
      songs: [SONG],
      nextSong: 2,
      annotations: {},
      recordingSync: { romashki: -30 },
      songVersions: {},
    }
    expect(restored(saved)).toEqual(saved)
  })

  it('keeps each recording’s Sync on a step within its range, and none that is in time', () => {
    expect(
      restored({ recordingSync: { a: 24, b: 9000, c: 0, d: 'x', e: -4 } }).recordingSync,
    ).toEqual({
      a: 20,
      b: 500,
    })
  })

  describe('annotations (R29 B8)', () => {
    const MARKS = [
      { at: 0, staff: 'treble', kind: 'fingering', value: 3 },
      { at: 24, staff: 'bass', kind: 'dynamic', value: 'mf' },
      { at: 48, staff: 'treble', kind: 'text', value: 'lightly' },
      { at: 72, staff: 'treble', kind: 'pause' },
    ]

    it('keeps each song’s typed marks, each where it reads', () => {
      const read = restored({
        annotations: {
          bz1: [...MARKS, { at: -1, staff: 'treble', kind: 'breath' }, { at: 0, kind: 'text' }],
          bz2: 'none',
        },
      })
      expect(read.annotations).toEqual({ bz1: MARKS })
    })

    it('carries the last version forward, and starts empty over one no step reaches', () => {
      expect(restored({ annotations: { bz1: MARKS } }, PIECES_VERSION - 1).annotations).toEqual({
        bz1: MARKS,
      })
      expect(restored({ annotations: { bz1: MARKS } }, 1).annotations).toEqual({})
    })
  })

  it('keeps 4/4 printed as common time, and reads anything else there as its figures (ADR 0114)', () => {
    const common = {
      ...MUSIC,
      meter: '4/4',
      sections: [{ kind: 'verse', lines: ['C'] }],
      staves: [{ notes: 'C4/4' }],
      hands: { lh: 'C3/4' },
    }
    expect(
      restored({ versions: { bz1: { ...common, timeSymbol: true } } }).versions.bz1?.timeSymbol,
    ).toBe(true)
    expect(
      restored({ versions: { bz1: { ...common, timeSymbol: 'yes' } } }).versions.bz1,
    ).not.toHaveProperty('timeSymbol')
  })

  it('keeps a tempo mark’s own unit, its tempo a whole tick’s part of a beat (ADR 0114)', () => {
    const eighths = { ...MUSIC, tempo: 46.5, tempoUnit: '8' }
    expect(restored({ versions: { bz1: eighths } }).versions.bz1).toMatchObject({
      tempo: 46.5,
      tempoUnit: '8',
    })
    expect(
      restored({ versions: { bz1: { ...MUSIC, tempoUnit: '32' } } }).versions.bz1,
    ).not.toHaveProperty('tempoUnit')
    expect(restored({ versions: { bz1: { ...MUSIC, tempo: 46.51 } } }).versions.bz1?.tempo).toBe(
      Math.round(46.51 * TICKS_PER_BEAT) / TICKS_PER_BEAT,
    )
  })

  it('keeps a chord symbol written in brackets and a hidden one', () => {
    const lines = ['Bm (A) _G-Em (F#7)@3-_Bm@1']
    const music = { ...MUSIC, sections: [{ kind: 'verse', n: 1, lines }] }
    expect(restored({ versions: { bz1: music } }).versions.bz1?.sections[0]?.lines).toEqual(lines)
    const broken = { ...MUSIC, sections: [{ kind: 'verse', n: 1, lines: ['Bm (A'] }] }
    expect(restored({ versions: { bz1: broken } }).versions).toEqual({})
  })

  it('keeps voices 2, 3 and 4 on a piano staff, reads a save from before them, and drops a fifth', () => {
    const rh = 'B4/4 v2:F#4/2@1 v3:D4/4@1 v4:B3/1@4 | - | - | -'
    const music = { ...MUSIC, hands: { rh } }
    expect(restored({ versions: { bz1: music } }).versions.bz1?.hands?.rh).toBe(rh)
    const before = { ...MUSIC, hands: { rh: 'B4/4 v2:F#4/2@1 | - | - | -' } }
    expect(restored({ versions: { bz1: before } }, 20).versions.bz1).toEqual(before)
    const broken = { ...MUSIC, hands: { rh: 'B4/4 v5:F#4/2@1 | - | - | -' } }
    expect(restored({ versions: { bz1: broken } }).versions).toEqual({})
  })

  it('keeps a tuplet’s own ratio, five eighths in the time of three, and drops one no tuplet has', () => {
    const notes = 'C5/3:10[ratio:5:3:8] D5/3:10 E5/3:10 F5/3:10 G5/3:10'
    const music = { ...MUSIC, staves: [{ notes }] }
    expect(restored({ versions: { bz1: music } }).versions.bz1?.staves?.[0]?.notes).toBe(notes)
    const broken = { ...MUSIC, staves: [{ notes: 'C5/1:2[ratio:4:2:8]' }] }
    expect(restored({ versions: { bz1: broken } }).versions).toEqual({})
  })

  it('keeps a tempo range’s upper value only above the tempo and within the tempo’s limits', () => {
    const read = (tempoTo: unknown) => restored({ versions: { bz1: { ...MUSIC, tempoTo } } })
    expect(read(64).versions.bz1).toMatchObject({ tempo: 56, tempoTo: 64 })
    for (const wrong of [56, 40, 301, Number.NaN, '64', 64.01])
      expect(read(wrong).versions.bz1).not.toHaveProperty('tempoTo')
  })

  it('keeps a section’s own key, and drops one no signature writes', () => {
    const changing = {
      ...MUSIC,
      sections: [
        { kind: 'verse', lines: ['C'] },
        { kind: 'verse', key: 'Db', lines: ['Db'] },
        { kind: 'verse', key: 'A#', lines: ['C'] },
      ],
      hands: { lh: 'B2/4 | - | -' },
    }
    const sections = restored({ versions: { bz1: changing } }).versions.bz1?.sections
    expect(sections?.map((section) => section.key)).toEqual([undefined, 'Db', undefined])
  })

  it('keeps a section’s own meter, and drops music whose section is counted in another kind (ADR 0097)', () => {
    const changing = {
      ...MUSIC,
      sections: [
        { kind: 'verse', lines: ['Bm'] },
        { kind: 'chorus', meter: '6/8', lines: ['G A'] },
        { kind: 'ending', meter: '17/8', lines: ['Bm'] },
      ],
      hands: { lh: 'B2/4 | - | - | -' },
    }
    const sections = restored({ versions: { bz1: changing } }).versions.bz1?.sections
    expect(sections?.map((section) => section.meter)).toEqual([undefined, '6/8', undefined])
    const simple = { ...changing, sections: [{ kind: 'verse', meter: '3/4', lines: ['Bm'] }] }
    expect(restored({ versions: { bz1: simple } }).versions).toEqual({})
  })

  it('keeps a section’s own pattern, and drops one the book has not', () => {
    const patterned = {
      ...MUSIC,
      sections: [
        { kind: 'verse', pattern: 'M3', lines: ['C'] },
        { kind: 'verse', pattern: 'my-1', lines: ['C'] },
        { kind: 'verse', lines: ['C'] },
      ],
      hands: { lh: 'B2/4 | - | -' },
    }
    const sections = restored({ versions: { bz1: patterned } }).versions.bz1?.sections
    expect(sections?.map((section) => section.pattern)).toEqual(['M3', undefined, undefined])
  })

  it('mends a tempo, pattern, key or staff it cannot read, drops music that still does not parse, and keeps each save it changes aside', () => {
    const versions = {
      bz1: MUSIC,
      bz2: { ...MUSIC, sections: [{ kind: 'verse', lines: ['Qm'] }] },
      bz3: { ...MUSIC, staves: [{ notes: 'Q4/1' }] },
      bz4: { ...MUSIC, staves: [{ notes: 'B4/4' }, { name: 'Two' }] },
      bz7: { ...MUSIC, staves: 'B4/4' },
      bz5: { ...MUSIC, hands: { rh: 'C4/4' } },
      bz6: { ...MUSIC, pattern: 'nope' },
      bz8: { ...MUSIC, meter: '5/16' },
      bz9: { ...MUSIC, tempo: 301 },
      bz10: { ...MUSIC, key: 'H' },
      bz11: { ...MUSIC, key: 'A#' },
      bz12: { ...MUSIC, sections: [{ kind: 'bridge', lines: ['C'] }] },
      bz13: 'Bm A G',
    }
    const storage = createMemoryStorage()
    storage.setItem(
      PIECES_STORAGE_KEY,
      JSON.stringify({ state: { versions }, version: PIECES_VERSION }),
    )
    const read = createPiecesStore({ storage, otherTabs: new EventTarget() }).getState().versions
    expect(Object.keys(read)).toEqual(['bz1', 'bz4', 'bz7', 'bz6', 'bz9', 'bz10', 'bz11'])
    expect(read).toMatchObject({ bz6: { pattern: 'r1' }, bz9: { tempo: 300 }, bz10: { key: 'C' } })
    const aside = JSON.parse(
      storage.getItem(`${PIECES_STORAGE_KEY}.v${PIECES_VERSION}.unread`) ?? '[]',
    )
    expect(aside).toEqual(
      Object.entries(versions)
        .filter(([id]) => id !== 'bz1')
        .map(([id, saved]) => ({ versions: { [id]: saved } })),
    )
  })

  it('reads a save of its own version alone: one with voices or instruments is another shape (ADR 0114)', () => {
    const sung = { ...MUSIC, voices: ['D4/4'], instruments: ['flute', 'cello'] }
    const kept = restored({ versions: { bz1: sung } }).versions.bz1
    expect(kept).toBeDefined()
    expect(kept).not.toHaveProperty('voices')
    expect(kept).not.toHaveProperty('instruments')
  })

  it('keeps each single staff with its name and clef, top down (ADR 0097)', () => {
    const named = {
      ...MUSIC,
      staves: [
        { name: 'Voice', notes: 'B4/4' },
        { name: { en: 'Cello', ru: 'Виолончель' }, clef: 'bass', notes: 'B2/4' },
        { name: '   ', clef: 'viola', notes: 'r/4' },
        { name: `  ${'Flute'.repeat(10)}  `, notes: 'r/4' },
      ],
    }
    expect(restored({ versions: { bz1: named } }).versions.bz1?.staves).toEqual([
      { name: 'Voice', notes: 'B4/4' },
      { name: { en: 'Cello', ru: 'Виолончель' }, clef: 'bass', notes: 'B2/4' },
      { notes: 'r/4' },
      { name: 'Flute'.repeat(8), notes: 'r/4' },
    ])
  })

  it('keeps a lead sheet only where the score has a single staff (ADR 0114, 0097)', () => {
    const read = (music: object) => restored({ versions: { bz1: music } }).versions.bz1
    expect(read({ ...MUSIC, leadSheet: true })).toEqual({ ...MUSIC, leadSheet: true })
    const { staves: _, ...pianoOnly } = MUSIC
    expect(read({ ...pianoOnly, leadSheet: true })).toEqual(pianoOnly)
    expect(read({ ...MUSIC, staves: [], leadSheet: true })).toEqual(pianoOnly)
    expect(read({ ...MUSIC, leadSheet: 'yes' })).toEqual(MUSIC)
  })

  it('keeps the words that read on the staff they are on, and drops a verse longer than it (ADR 0097)', () => {
    const staves = [{ notes: 'B4/2 A4/2' }]
    const sung = { ...MUSIC, staves, lyrics: ['one two', 'eins'] }
    expect(restored({ versions: { bz1: sung } }).versions.bz1?.lyrics).toEqual(['one two', 'eins'])
    const long = { ...sung, lyrics: ['one two three'] }
    expect(restored({ versions: { bz1: long } }).versions.bz1).toEqual({ ...MUSIC, staves })
    expect(restored({ versions: { bz1: { ...sung, lyrics: 'one two' } } }).versions.bz1).toEqual({
      ...MUSIC,
      staves,
    })
    const second = {
      ...MUSIC,
      staves: [...MUSIC.staves!, ...staves],
      lyrics: ['one two'],
      lyricsOn: 1,
    }
    expect(restored({ versions: { bz1: second } }).versions.bz1).toEqual(second)
    const lost = { ...sung, lyrics: ['one'], lyricsOn: 3 }
    expect(restored({ versions: { bz1: lost } }).versions.bz1).toEqual({
      ...MUSIC,
      staves,
      lyrics: ['one'],
    })
  })

  it('keeps lyrics on the upper staff of a piece with a single staff, read on its notes (ADR 0097)', () => {
    const hands = { rh: 'B4/2 A4/2 | - | - | -', lh: 'B2/4 | - | - | -' }
    const upper = { ...MUSIC, hands, lyrics: ['one two'], lyricsOn: 'rh' }
    expect(restored({ versions: { bz1: upper } }).versions.bz1).toEqual(upper)
    const long = { ...upper, lyrics: ['one two three'] }
    expect(restored({ versions: { bz1: long } }).versions.bz1).toEqual({ ...MUSIC, hands })
    const tuned = { ...MUSIC, lyrics: ['one'], lyricsOn: 0 }
    expect(restored({ versions: { bz1: tuned } }).versions.bz1).toEqual({
      ...MUSIC,
      lyrics: ['one'],
    })
  })

  it('keeps a version’s own title of 1 to 80 characters, trimmed, and drops another (ADR 0114)', () => {
    const versions = {
      bz1: { ...MUSIC, title: '  Thanks  ' },
      bz2: { ...MUSIC, title: '   ' },
      bz3: { ...MUSIC, title: 'x'.repeat(81) },
      bz5: { ...MUSIC, title: 5 },
    }
    const read = restored({ versions }).versions
    expect(read.bz1).toEqual({ ...MUSIC, title: 'Thanks' })
    for (const id of ['bz2', 'bz3', 'bz5']) expect(read[id]).toEqual(MUSIC)
  })

  it('keeps a score’s header line by line and its layout field by field (ADR 0114)', () => {
    const versions = {
      bz1: {
        ...MUSIC,
        header: { subtitle: '  Op. 2 ', composer: 'Clara', lyricist: '  ', arranger: 4, x: 'y' },
        layout: { staffSize: 8.5, barsPerLine: 12, font: 'Gootville' },
      },
      bz2: { ...MUSIC, header: { composer: '' }, layout: { staffSize: 7, barsPerLine: 4 } },
    }
    const read = restored({ versions }).versions
    expect(read.bz1).toEqual({
      ...MUSIC,
      header: { subtitle: 'Op. 2', composer: 'Clara' },
      layout: { staffSize: 8.5 },
    })
    expect(read.bz2).toEqual({ ...MUSIC, layout: { barsPerLine: 4 } })
  })

  it('keeps a pedal line that reads, in order, and reads one that does not as none (ADR 0097)', () => {
    const versions = {
      bz1: { ...MUSIC, pedal: 'up@3.5 down@0 down@2 up@2' },
      bz2: { ...MUSIC, pedal: 'down@0 lift@2' },
      bz3: { ...MUSIC, pedal: '' },
    }
    const read = restored({ versions }).versions
    expect(read.bz1).toEqual({ ...MUSIC, pedal: 'down@0 change@2 up@3.5' })
    expect(read.bz2).toEqual(MUSIC)
    expect(read.bz3).toEqual(MUSIC)
  })

  it('reads nothing of a save from before the pedal was a line of its own', () => {
    const saved = { versions: { bz1: MUSIC }, songs: [SONG], nextSong: 2 }
    expect(restored(saved, 8)).toEqual({
      versions: {},
      songs: [],
      nextSong: 1,
      annotations: {},
      recordingSync: {},
      songVersions: {},
    })
  })

  it('drops a single staff longer than its chart', () => {
    const versions = { bz1: { ...MUSIC, staves: [{ notes: 'B4/4' }, { notes: 'B4/16 B4/1' }] } }
    expect(restored({ versions }).versions).toEqual({})
  })

  it('keeps a song with an own id and a title, cut to 80 characters, once, mending what it cannot read', () => {
    const songs = [
      { ...SONG, title: '  Morning  ' },
      { ...SONG, id: 'my-2', title: '   ' },
      { ...SONG, id: 'my-3', title: 'x'.repeat(81) },
      { ...SONG, id: 'song-4' },
      { ...SONG, title: 'Twice' },
      { ...SONG, id: 'my-5', tempo: 10 },
      { ...SONG, id: 'my-6', added: 'yesterday' },
      { ...SONG, id: 'my-7', added: undefined },
    ]
    expect(restored({ songs, nextSong: 9 }).songs).toEqual([
      SONG,
      { ...SONG, id: 'my-3', title: 'x'.repeat(80) },
      { ...SONG, id: 'my-5', tempo: 20 },
      { ...SONG, id: 'my-6', added: new Date(0).toISOString() },
      { ...SONG, id: 'my-7', added: new Date(0).toISOString() },
    ])
  })

  it('keeps who published a song saved from the Public library, as long as a title at most', () => {
    expect(restored({ songs: [{ ...SONG, author: '  Ana  ' }], nextSong: 2 }).songs).toEqual([
      { ...SONG, author: 'Ana' },
    ])
    expect(restored({ songs: [{ ...SONG, author: 7 }], nextSong: 2 }).songs).toEqual([SONG])
    expect(
      restored({ songs: [{ ...SONG, author: 'x'.repeat(200) }], nextSong: 2 }).songs[0]?.author,
    ).toHaveLength(80)
  })

  it('keeps the Explore item a song was added from, a field added later read as none', () => {
    expect(restored({ songs: [{ ...SONG, publicId: 'abc-1' }], nextSong: 2 }).songs).toEqual([
      { ...SONG, publicId: 'abc-1' },
    ])
    expect(restored({ songs: [{ ...SONG, publicId: 7 }], nextSong: 2 }).songs).toEqual([SONG])
  })

  it('keeps nextSong past every own id', () => {
    expect(restored({ songs: [{ ...SONG, id: 'my-7' }], nextSong: 3 }).nextSong).toBe(8)
    expect(restored({ nextSong: 'many' }).nextSong).toBe(1)
  })

  it('follows another tab’s saves', () => {
    const storage = createMemoryStorage()
    const otherTabs = new EventTarget()
    const store = createPiecesStore({ storage, otherTabs })
    const saved = JSON.stringify({
      state: { versions: { bz1: MUSIC }, songs: [], nextSong: 1 },
      version: PIECES_VERSION,
    })
    storage.setItem(PIECES_STORAGE_KEY, saved)
    otherTabs.dispatchEvent(
      new StorageEvent('storage', { key: PIECES_STORAGE_KEY, newValue: saved }),
    )
    expect(store.getState().versions).toEqual({ bz1: MUSIC })
  })

  it('keeps the music it holds as it was where another tab’s save leaves it so', () => {
    const storage = createMemoryStorage()
    const otherTabs = new EventTarget()
    const store = createPiecesStore({ storage, otherTabs })
    const savedElsewhere = (state: unknown) => {
      const newValue = JSON.stringify({ state, version: PIECES_VERSION })
      storage.setItem(PIECES_STORAGE_KEY, newValue)
      otherTabs.dispatchEvent(new StorageEvent('storage', { key: PIECES_STORAGE_KEY, newValue }))
    }
    savedElsewhere({ versions: { bz1: MUSIC }, songs: [SONG], nextSong: 2 })
    const { versions, songs } = store.getState()
    const other = { ...SONG, id: 'my-2', title: 'Evening' }
    savedElsewhere({ versions: { bz1: MUSIC }, songs: [SONG, other], nextSong: 3 })
    expect(store.getState().versions.bz1).toBe(versions.bz1)
    expect(store.getState().songs[0]).toBe(songs[0])
    expect(store.getState().songs[1]).toEqual(other)
  })
})
