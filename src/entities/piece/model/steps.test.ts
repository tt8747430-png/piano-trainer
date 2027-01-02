import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createPiecesStore, PIECES_STORAGE_KEY, PIECES_VERSION, type PiecesState } from './store'
import { musicWithChanges } from './version-changes'
import { flowsOfMusic } from './flows-step'

function versionIn(state: PiecesState, id: string) {
  const changes = state.versions[id]
  return changes ? (musicWithChanges(undefined, changes) ?? undefined) : undefined
}
import {
  changesBecomeBarMarks,
  historyChangesBecomeBarMarks,
  historyTempoMarksBecomeBarMarks,
  historyFlagsBecomeSpans,
  historyTextFlagsBecomeStyles,
  historyPageBreaksBecomeFrames,
  historyPlayersHoldInstruments,
  commonTimeBecomesTimeSymbol,
  leadSheetForHiddenPiano,
  historyOfPersonalSongIds,
  historySectionsBecomeMarks,
  melodyBecomesStaff,
  personalSongIds,
  personalSongsAddedLongAgo,
  sectionsBecomeMarks,
  staffSizeInMillimetres,
  PIECES_STEPS,
} from './steps'
import { versionsShareMusic } from './versions-step'

const RECORDINGS_STEP = 45

const opened = (storage: Storage) => createPiecesStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(PIECES_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const CHART = {
  key: 'Bm',
  meter: '12/8',
  tempo: 56,
  pattern: 'r1',
  sections: [{ kind: 'verse', n: 1, lines: ['Bm A G-Em F#7'] }],
  hands: { lh: 'B2/4 | - | - | -' },
}

const WITH_MELODY = { ...CHART, melody: 'B4/4' }
const WITH_STAVES = { ...CHART, staves: [{ notes: 'B4/4' }] }
const ADDED = '2026-11-01T09:00:00.000Z'

const { sections: _sections, ...IN_LINES } = WITH_STAVES

const stateAt = (version: number) => {
  const flat =
    version < 7
      ? WITH_MELODY
      : version < 33
        ? WITH_STAVES
        : { ...IN_LINES, lines: ['{verse n=1} Bm A G-Em F#7'] }
  const music = version < 42 ? flat : flowsOfMusic(flat)
  const song = {
    id: version < 32 ? 'my-1' : 'song-1',
    ...(version < 42
      ? { title: 'Morning', ...music }
      : flowsOfMusic({ ...flat, title: 'Morning' })),
    ...(version < 13 ? {} : { added: ADDED }),
  }
  const saved = {
    versions: { bz1: music },
    songs: [song],
    nextSong: 2,
    ...(version < 10 ? {} : { annotations: {} }),
    ...(version < 12
      ? {}
      : version < RECORDINGS_STEP
        ? { recordingSync: {} }
        : { recordingOffsets: {} }),
    ...(version < 14 ? {} : { songVersions: {} }),
  }
  return version < 43 ? saved : versionsShareMusic(saved)
}

describe('the pieces store’s steps', () => {
  it('makes a score that hid the piano a lead sheet', () => {
    expect(
      leadSheetForHiddenPiano({ versions: { bz1: { ...WITH_MELODY, hidden: ['piano'] } } }),
    ).toEqual({ versions: { bz1: { ...WITH_MELODY, leadSheet: true } } })
    expect(leadSheetForHiddenPiano({ songs: [{ ...WITH_MELODY, hidden: [] }] })).toEqual({
      songs: [WITH_MELODY],
    })
  })

  it('makes the tune the first single staff, the words on it', () => {
    expect(
      melodyBecomesStaff({ songs: [{ ...WITH_MELODY, lyrics: ['one'], lyricsOn: 'melody' }] }),
    ).toEqual({ songs: [{ ...WITH_STAVES, lyrics: ['one'], lyricsOn: 0 }] })
    expect(melodyBecomesStaff({ versions: { bz1: { ...CHART, lyricsOn: 'rh' } } })).toEqual({
      versions: { bz1: { ...CHART, lyricsOn: 'rh' } },
    })
  })

  it('names common time a time symbol', () => {
    expect(commonTimeBecomesTimeSymbol({ versions: { bz1: { commonTime: true } } })).toEqual({
      versions: { bz1: { timeSymbol: true } },
    })
  })

  it('gives a staff size in millimetres, 100% being 7', () => {
    expect(
      staffSizeInMillimetres({ versions: { bz1: { layout: { staffSize: 115, barsPerLine: 4 } } } }),
    ).toEqual({ versions: { bz1: { layout: { staffSize: 8.1, barsPerLine: 4 } } } })
    expect(staffSizeInMillimetres({ versions: { bz1: { layout: { staffSize: 75 } } } })).toEqual({
      versions: { bz1: { layout: { staffSize: 5.3 } } },
    })
  })

  it('dates an own song added before songs kept the day', () => {
    expect(
      personalSongsAddedLongAgo({ songs: [{ id: 'my-1' }, { id: 'my-2', added: ADDED }] }),
    ).toEqual({
      songs: [
        { id: 'my-1', added: '1970-01-01T00:00:00.000Z' },
        { id: 'my-2', added: ADDED },
      ],
    })
    expect(personalSongsAddedLongAgo(3)).toBe(3)
  })

  it('gives the learner’s songs their song ids, and the patterns in their versions pattern ids', () => {
    const versions = (pattern: string) => ({
      list: [
        { id: 'v1', name: 'Slow', params: { pattern, tempo: 60 } },
        { id: 'v2', name: 'Plain', params: {} },
      ],
      opens: 'v1',
      next: 3,
      names: {},
    })
    expect(
      personalSongIds({
        versions: { bz1: CHART, 'my-4': CHART },
        songs: [{ id: 'my-1', title: 'Morning' }, 'odd'],
        nextSong: 5,
        annotations: { 'my-1': [{ bar: 1 }], bz1: [] },
        recordingSync: { 'my-1': 20 },
        songVersions: { 'my-1': versions('my-2'), bz1: versions('waltz') },
        liveTempo: { 'my-1': { tempo: 90 } },
        comments: { 'my-3': [{ text: 'here' }] },
      }),
    ).toEqual({
      versions: { bz1: CHART, 'song-4': CHART },
      songs: [{ id: 'song-1', title: 'Morning' }, 'odd'],
      nextSong: 5,
      annotations: { 'song-1': [{ bar: 1 }], bz1: [] },
      recordingSync: { 'song-1': 20 },
      songVersions: { 'song-1': versions('pattern-2'), bz1: versions('waltz') },
      liveTempo: { 'song-1': { tempo: 90 } },
      comments: { 'song-3': [{ text: 'here' }] },
    })
    expect(personalSongIds('broken')).toBe('broken')
  })

  it('keeps the score history of each of the learner’s songs under its song id', () => {
    expect(historyOfPersonalSongIds({ moments: { 'my-1': [{ at: 1 }], bz1: [] } })).toEqual({
      moments: { 'song-1': [{ at: 1 }], bz1: [] },
    })
    expect(historyOfPersonalSongIds('broken')).toBe('broken')
  })

  it.each(Array.from({ length: PIECES_VERSION - 1 }, (_, at) => at + 1))(
    'reads a version-%i save forward',
    (version) => {
      const state = opened(savedAt(version, stateAt(version))).getState()
      expect(versionIn(state, 'bz1')).toMatchObject({ key: 'Bm', staves: [{ notes: 'B4/4' }] })
      expect(state.songs.map((song) => [song.id, song.title, song.key])).toEqual([
        ['song-1', 'Morning', 'Bm'],
      ])
    },
  )

  it('reads a version-29 save into the version where a line holds the words on its chords', () => {
    const sung = {
      ...CHART,
      sections: [{ kind: 'verse', lines: ['G C'], words: [['Amazing', 'grace']] }],
    }
    const state = opened(
      savedAt(29, { songs: [{ id: 'my-1', title: 'Grace', added: ADDED, ...sung }], nextSong: 2 }),
    ).getState()
    expect(PIECES_VERSION).toBe(55)
    expect(state.songs[0]?.lines).toEqual(['{verse} G "Amazing" C "grace"'])
  })

  const SECTIONS = [
    { kind: 'intro', lines: ['Bm Bm'] },
    {
      kind: 'verse',
      n: 2,
      key: 'D',
      meter: '6/8',
      pattern: 'r1',
      lines: ['|: Bm A', 'G-Em F#7 :|'],
      words: [
        ['Hel-', 'lo'],
        ['', 'dear', 'friend'],
      ],
    },
    {
      kind: 'part',
      label: 'B side',
      detail: { en: 'in A minor', ru: 'в ля миноре' },
      lines: ['_ Am'],
    },
    { kind: 'chorus', last: true, lines: ['[1 C :|', '[2 D'] },
  ]
  const PLAIN = { key: 'Bm', meter: '12/8', tempo: 56, pattern: 'r1' }
  const LINES = [
    '{intro} Bm Bm',
    '{verse n=2 pattern=r1} {key=D} {meter=6/8} |: Bm "Hel-" A "lo"',
    'G-Em "" "dear" F#7 "friend" :|',
    '{part label="B side" en="in A minor" ru="в ля миноре"} {key=Bm} {meter=12/8} _ Am',
    '{chorus last} [1 C :|',
    '[2 D',
  ]

  it('flattens each song’s sections into lines, a section a mark on its first bar', () => {
    const music = { ...PLAIN, sections: SECTIONS }
    const { sections: _sections, ...rest } = music
    const versions = {
      list: [
        { id: 'v1', name: 'Slow', params: {}, music },
        { id: 'v2', name: 'Plain', params: {} },
      ],
      opens: 'v1',
      next: 3,
      names: {},
    }
    expect(
      sectionsBecomeMarks({
        versions: { bz1: music },
        songs: [{ id: 'song-1', title: 'Morning', ...music }, 'odd'],
        songVersions: { 'song-1': versions, bz1: { list: 'odd' } },
        nextSong: 2,
      }),
    ).toEqual({
      versions: { bz1: { ...rest, lines: LINES } },
      songs: [{ id: 'song-1', title: 'Morning', ...rest, lines: LINES }, 'odd'],
      songVersions: {
        'song-1': {
          ...versions,
          list: [{ ...versions.list[0], music: { ...rest, lines: LINES } }, versions.list[1]],
        },
        bz1: { list: 'odd' },
      },
      nextSong: 2,
    })
    expect(sectionsBecomeMarks('broken')).toBe('broken')
  })

  it('reads a version-32 song, its versions and its saved versions in lines', () => {
    const music = { ...PLAIN, sections: SECTIONS }
    const state = opened(
      savedAt(32, {
        versions: { bz1: music },
        songs: [{ id: 'song-1', title: 'Morning', added: ADDED, ...music }],
        nextSong: 2,
        songVersions: {
          'song-1': {
            list: [{ id: 'v1', name: 'Slow', params: {}, music }],
            opens: 'v1',
            next: 2,
            names: {},
          },
        },
      }),
    ).getState()
    expect(versionIn(state, 'bz1')?.lines).toEqual(LINES)
    expect(state.songs[0]?.lines).toEqual(LINES)
    const changes = state.songVersions['song-1']?.list[0]?.changes
    expect(changes && musicWithChanges(state.songs[0], changes)?.lines).toEqual(LINES)
  })

  it('flattens the sections of the score history the same way', () => {
    const music = { ...PLAIN, sections: SECTIONS }
    const { sections: _sections, ...rest } = music
    expect(
      historySectionsBecomeMarks({ moments: { 'song-1': [{ at: 1, music }, 'odd'], bz1: 'odd' } }),
    ).toEqual({
      moments: { 'song-1': [{ at: 1, music: { ...rest, lines: LINES } }, 'odd'], bz1: 'odd' },
    })
    expect(historySectionsBecomeMarks('broken')).toBe('broken')
  })

  const MARKED = [
    '{intro} Bm Bm',
    '{verse n=2 key=D meter=6/8 pattern=r1} |: Bm A',
    'G-Em F#7 :|',
    '{chorus key=D} G D',
    '{ending} Bm',
  ]
  const IN_BARS = [
    '{intro} Bm Bm',
    '{verse n=2 pattern=r1} {key=D} {meter=6/8} |: Bm A',
    'G-Em F#7 :|',
    '{chorus} {meter=12/8} G D',
    '{ending} {key=Bm} Bm',
  ]

  it('moves each section mark’s key and meter onto its first bar, as changes in force', () => {
    const music = { ...PLAIN, lines: MARKED }
    const versions = { list: [{ id: 'v1', name: 'Slow', params: {}, music }], opens: 'v1' }
    expect(
      changesBecomeBarMarks({
        versions: { bz1: music },
        songs: [{ id: 'song-1', title: 'Morning', ...music }],
        songVersions: { 'song-1': versions },
      }),
    ).toEqual({
      versions: { bz1: { ...PLAIN, lines: IN_BARS } },
      songs: [{ id: 'song-1', title: 'Morning', ...PLAIN, lines: IN_BARS }],
      songVersions: {
        'song-1': {
          ...versions,
          list: [{ ...versions.list[0], music: { ...PLAIN, lines: IN_BARS } }],
        },
      },
    })
    expect(
      historyChangesBecomeBarMarks({ moments: { 'song-1': [{ at: 1, music }, 'odd'] } }),
    ).toEqual({ moments: { 'song-1': [{ at: 1, music: { ...PLAIN, lines: IN_BARS } }, 'odd'] } })
    const once = changesBecomeBarMarks({ versions: { bz1: music } })
    expect(changesBecomeBarMarks(once)).toEqual(once)
  })

  it('reads a version-33 song whose sections hold their key and meter', () => {
    const music = { ...PLAIN, lines: MARKED }
    const state = opened(
      savedAt(33, { versions: { bz1: music }, songs: [], nextSong: 1 }),
    ).getState()
    expect(versionIn(state, 'bz1')?.lines).toEqual(IN_BARS)
  })

  it('reads a version-34 song whose notes hold tempo marks, and its history', () => {
    const music = {
      ...PLAIN,
      lines: ['{verse} Bm Bm'],
      staves: [{ notes: 'B4/2 B4/2[tempo:40] | B4/4' }],
    }
    const moved = {
      ...music,
      lines: ['{verse} {tempo=40 at=2} Bm Bm'],
      staves: [{ notes: 'B4/2 B4/2 | B4/4' }],
    }
    const state = opened(
      savedAt(34, { versions: { bz1: music }, songs: [], nextSong: 1 }),
    ).getState()
    expect(versionIn(state, 'bz1')).toMatchObject({ lines: moved.lines, staves: moved.staves })
    expect(historyTempoMarksBecomeBarMarks({ moments: { bz1: [{ at: 1, music }] } })).toEqual({
      moments: { bz1: [{ at: 1, music: moved }] },
    })
  })

  it('reads a version-35 song whose notes hold slur and hairpin flags, and its history', () => {
    const music = {
      ...PLAIN,
      lines: ['{verse} Bm Bm'],
      staves: [{ notes: 'B4/2[(,cresc] B4/2[),/hairpin] | B4/4' }],
    }
    const moved = {
      ...music,
      staves: [
        {
          notes: 'B4/2 B4/2 | B4/4',
          spans: [
            { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
            {
              kind: 'hairpin',
              form: 'cresc',
              from: { bar: 1, beat: '0' },
              to: { bar: 1, beat: '2' },
            },
          ],
        },
      ],
    }
    const state = opened(
      savedAt(35, { versions: { bz1: music }, songs: [], nextSong: 1 }),
    ).getState()
    expect(versionIn(state, 'bz1')).toMatchObject({ staves: moved.staves })
    expect(historyFlagsBecomeSpans({ moments: { bz1: [{ at: 1, music }] } })).toEqual({
      moments: { bz1: [{ at: 1, music: moved }] },
    })
  })

  it('reads a version-36 song whose texts hold bold and italic flags, its layout and history', () => {
    const music = {
      ...PLAIN,
      lines: ['{verse} Bm Bm'],
      staves: [{ notes: 'B4/2[txt:dolce,tbold,titalic] B4/2 | B4/4' }],
      layouts: { score: { text: { title: { font: 'sans', size: 30 } } } },
    }
    const moved = {
      ...music,
      staves: [{ notes: 'B4/2[txt:dolce,tchar:character.bold-italic] B4/2 | B4/4' }],
      layouts: { score: { styles: { paragraph: [{ id: 'paragraph.title', font: 'sans' }] } } },
    }
    const storage = savedAt(36, {
      versions: { bz1: music },
      songs: [],
      nextSong: 1,
      newLayout: { format: { text: { tempo: { font: 'serif', size: 13 } }, pageSize: 'a5' } },
    })
    const state = opened(storage).getState()
    expect(versionIn(state, 'bz1')).toMatchObject({ staves: moved.staves, layouts: moved.layouts })
    expect(state.newLayout).toEqual({ format: { pageSize: 'a5' } })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v36`)).not.toBeNull()
    expect(historyTextFlagsBecomeStyles({ moments: { bz1: [{ at: 1, music }] } })).toEqual({
      moments: { bz1: [{ at: 1, music: moved }] },
    })
  })

  it('reads a version-37 song whose page breaks and bars per system become frame and system breaks', () => {
    const music = {
      ...PLAIN,
      lines: ['{verse} Bm Bm Page Bm Bm Bm Bm'],
      layouts: {
        score: { barsPerLine: 3, pageNumbers: 'none' },
        parts: { p1: { barsPerLine: 2 } },
      },
    }
    const moved = {
      ...music,
      lines: ['{verse} Bm Bm {frame} Bm', 'Bm Bm Bm'],
      layouts: {
        score: {
          pages: {
            templates: [
              {
                id: 'default',
                kind: 'default',
                frames: [expect.objectContaining({ kind: 'music' })],
              },
            ],
          },
        },
        parts: { p1: {} },
      },
    }
    const storage = savedAt(37, {
      versions: { bz1: music },
      songs: [],
      nextSong: 1,
      newLayout: { format: { barsPerLine: 4, pageSize: 'a5' } },
    })
    const state = opened(storage).getState()
    expect(versionIn(state, 'bz1')).toMatchObject({ lines: moved.lines })
    expect(versionIn(state, 'bz1')?.layouts?.score?.pages?.templates?.[0]?.frames).toHaveLength(1)
    expect(state.newLayout).toEqual({ format: { pageSize: 'a5' } })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v37`)).not.toBeNull()
    expect(historyPageBreaksBecomeFrames({ moments: { bz1: [{ at: 1, music }] } })).toEqual({
      moments: { bz1: [{ at: 1, music: moved }] },
    })
  })

  it('reads a version-39 song whose players hold one instrument each into players with instruments', () => {
    const players = [
      { id: 'soprano', kind: 'section', staves: ['staff0'], instrument: 'voice', chords: true },
      { id: 'organ', name: 'Organ', kind: 'solo', staves: ['staff1', 'staff2'] },
    ]
    const held = [
      {
        id: 'soprano',
        kind: 'section',
        instruments: [{ instrument: 'voice', staves: ['staff0'] }],
        chords: true,
      },
      { id: 'organ', name: 'Organ', kind: 'solo', instruments: [{ staves: ['staff1', 'staff2'] }] },
    ]
    const music = {
      ...PLAIN,
      lines: ['{verse} Bm'],
      staves: [{ notes: 'B4/4' }, { notes: 'B3/4' }, { notes: 'B2/4' }],
      leadSheet: true,
      players,
    }
    const storage = savedAt(39, { versions: { bz1: music }, songs: [], nextSong: 1 })
    const state = opened(storage).getState()
    expect(versionIn(state, 'bz1')?.players).toEqual([
      held[0],
      { ...held[1], instruments: [{ instrument: 'organ', staves: ['staff1', 'staff2'] }] },
    ])
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v39`)).not.toBeNull()
    expect(historyPlayersHoldInstruments({ moments: { bz1: [{ at: 1, music }] } })).toEqual({
      moments: { bz1: [{ at: 1, music: { ...music, players: held } }] },
    })
  })

  it('reads a version-4 lead sheet forward', () => {
    const music = { ...WITH_MELODY, hidden: ['piano'] }
    const state = opened(savedAt(4, { versions: { bz1: music } })).getState()
    expect(versionIn(state, 'bz1')).toMatchObject({ leadSheet: true, staves: [{ notes: 'B4/4' }] })
  })

  it('merges a discarded save into the songs kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: stateAt(13), version: 13 })
    const since = { id: 'song-1', title: 'Since', added: ADDED, ...WITH_STAVES }
    const storage = savedAt(PIECES_VERSION, { songs: [since], nextSong: 2 })
    storage.setItem(`${PIECES_STORAGE_KEY}.v13`, discarded)
    const carried = JSON.stringify({ state: stateAt(20), version: 20 })
    storage.setItem(`${PIECES_STORAGE_KEY}.v20`, carried)

    const store = opened(storage)
    const state = store.getState()

    expect(state.songs.map((song) => [song.id, song.title])).toEqual([
      ['song-1', 'Since'],
      [expect.stringMatching(/^song-\d{6,}$/), 'Morning'],
    ])
    expect(versionIn(state, 'bz1')).toMatchObject({ key: 'Bm' })
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v13`)).toBeNull()
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v13.recovered`)).toBe(discarded)
    expect(storage.getItem(`${PIECES_STORAGE_KEY}.v20`)).toBe(carried)

    store.setState({ songs: state.songs.slice(0, 1), versions: {} })
    const again = opened(storage).getState()
    expect(again.songs.map((song) => song.id)).toEqual(['song-1'])
    expect(again.versions).toEqual({})
  })

  it('reads a version-46 save of a learner’s versions with no record of the music they were made on', () => {
    const changes = {
      flows: { f1: { staves: { at: { 0: { notes: { at: { 3: ' F4/2 F4/2 ' } } } } } } },
    }
    const songVersions = {
      house: {
        list: [{ id: 'v1', name: 'Mine', params: {}, changes }],
        opens: 'v1',
        next: 2,
        names: {},
      },
    }
    const state = opened(savedAt(46, { songVersions })).getState()
    expect(state.songVersions).toEqual(songVersions)
    expect(state.songVersions.house?.basePrints).toBeUndefined()
  })

  it('reads a version-47 save, whose edits of catalog pieces keep no music they were made on', () => {
    const versions = {
      house: { flows: { f1: { staves: { at: { 0: { notes: { at: { 3: ' F4/2 F4/2 ' } } } } } } } },
    }
    const state = opened(savedAt(47, { versions })).getState()
    expect(state.versions).toEqual(versions)
    expect(state.versionBasePrints).toBeUndefined()
  })
})

it('keeps the stars typed in the lyrics of a named version', () => {
  const sung = (verse: string) => ({
    versions: {},
    songs: [],
    songVersions: {
      house: {
        list: [{ id: 'v1', changes: { flows: { f1: { set: { lyrics: [verse] } } } } }],
        next: 2,
      },
    },
  })
  expect(PIECES_STEPS[51](sung('*Glo- ria'))).toEqual(sung('\u2060*Glo- ria'))
})
