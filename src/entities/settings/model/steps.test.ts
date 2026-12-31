import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { SETTINGS_STORAGE_KEY, SETTINGS_VERSION } from './saved-as'
import {
  barsAndChordSymbolsRenamed,
  barsGroupFoldsRenamed,
  chosenKeysAdded,
  paletteNamesBecomeCommands,
  personalLibraryFoldRenamed,
  countdownHeard,
  countInBecomesCountdown,
  handVolumesBecomeStaves,
  hearNotesInTheView,
  notationBecomesSheetMusic,
  paletteFoldedInEachPlace,
  paletteFoldedOnce,
  pianoViewInOnePlace,
  playlistBarsRenamed,
  sheetViewsRenamed,
  textSizesNamed,
  verticalScrollReadAsPage,
} from './steps'
import { createSettingsStore } from './store'

const opened = (storage: Storage) =>
  createSettingsStore({
    storage,
    otherTabs: new EventTarget(),
    languages: ['en'],
    finePointer: true,
  })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

describe('the settings store’s steps', () => {
  it('folds the palette in each place it stood as it was folded', () => {
    expect(paletteFoldedInEachPlace({ paletteFolded: false })).toEqual({
      paletteFolded: { beside: false, foot: false },
    })
    expect(paletteFoldedOnce({ paletteFolded: { panel: false }, editing: {} })).toEqual({
      paletteFolded: false,
      editing: {},
    })
  })

  it('moves the editor’s start mode to the top, keeping the rest of Editing', () => {
    expect(
      paletteFoldedOnce({
        editing: { startMode: 'insert', hearNotes: false, paletteSide: 'left' },
      }),
    ).toEqual({ editorMode: 'insert', editing: { hearNotes: false, paletteSide: 'left' } })
  })

  it('shows sheet music where notation was on', () => {
    expect(notationBecomesSheetMusic({ scoreView: { notation: true, keys: false } })).toEqual({
      scoreView: { music: 'sheet', keys: false },
    })
    expect(notationBecomesSheetMusic({ scoreView: { notation: false } })).toEqual({
      scoreView: {},
    })
  })

  it('names the sheet views as they were renamed, then reads Vertical scroll as Page', () => {
    expect(sheetViewsRenamed({ scoreView: { layout: 'horizontal' } })).toEqual({
      scoreView: { layout: 'panorama' },
    })
    expect(sheetViewsRenamed({ scoreView: { layout: 'scroll' } })).toEqual({
      scoreView: { layout: 'vertical' },
    })
    expect(verticalScrollReadAsPage({ scoreView: { layout: 'vertical' } })).toEqual({
      scoreView: { layout: 'page' },
    })
  })

  it('gives each hand’s volume to its staff', () => {
    expect(
      handVolumesBecomeStaves({
        sound: { rh: 80, lh: 60, staves: 50, recording: 100, click: 70 },
      }),
    ).toEqual({ sound: { staves: { treble: 80, bass: 60 }, recording: 100, click: 70 } })
  })

  it('makes the count-in a countdown, heard', () => {
    expect(countInBecomesCountdown({ practice: { countIn: true, metronome: false } })).toEqual({
      practice: { metronome: false },
      playback: { countdown: 'audible' },
    })
    expect(countInBecomesCountdown({ practice: { countIn: false } })).toEqual({
      practice: {},
      playback: { countdown: 'none' },
    })
    expect(countdownHeard({ playback: { countdown: 'visual' } })).toEqual({
      playback: { countdown: 'audible' },
    })
  })

  it('names each text size by the nearest of three', () => {
    expect(
      [80, 90, 100, 115, 130, 150].map((textSize) => textSizesNamed({ scoreView: { textSize } })),
    ).toEqual(
      ['small', 'small', 'medium', 'large', 'large', 'large'].map((textSize) => ({
        scoreView: { textSize },
      })),
    )
  })

  it('hears notes while editing in the View as it was in Editing', () => {
    expect(
      hearNotesInTheView({ editing: { hearNotes: false }, scoreView: { keys: true } }),
    ).toEqual({ scoreView: { keys: true, hearNotes: false } })
    expect(hearNotesInTheView({ theme: 'dark' })).toEqual({ theme: 'dark' })
  })

  it.each(Array.from({ length: SETTINGS_VERSION - 1 }, (_, at) => at + 1))(
    'reads a version-%i save forward',
    (version) => {
      const state = opened(savedAt(version, { theme: 'dark', locale: 'ru' })).getState()
      expect(state).toMatchObject({ theme: 'dark', locale: 'ru', errorReports: true })
    },
  )

  it('reads a version-4 save’s palette, start mode and Editing forward', () => {
    const state = opened(
      savedAt(4, {
        theme: 'dark',
        paletteFolded: false,
        editing: { hearNotes: false, startMode: 'insert' },
        scoreView: { notation: true, layout: 'horizontal', textSize: 130 },
        sound: { rh: 80, lh: 60, staves: 100, recording: 90, click: 100 },
        practice: { countIn: true, fingerNumbers: true },
      }),
    ).getState()
    expect(state.paletteFolded).toBe(false)
    expect(state.editorMode).toBe('insert')
    expect(state.scoreView).toMatchObject({
      music: 'sheet',
      layout: 'panorama',
      textSize: 'large',
      hearNotes: false,
    })
    expect(state.sound).toMatchObject({ staves: { treble: 80, bass: 60 }, recording: 90 })
    expect(state.playback.countdown).toBe('audible')
    expect(state.practice.fingerNumbers).toBe(true)
  })

  it('recovers a discarded save only while the settings are as they started, and renames it', () => {
    const discarded = JSON.stringify({ state: { theme: 'dark' }, version: 40 })
    const storage = createMemoryStorage()
    storage.setItem(`${SETTINGS_STORAGE_KEY}.v40`, discarded)

    const store = opened(storage)

    expect(store.getState().theme).toBe('dark')
    expect(storage.getItem(`${SETTINGS_STORAGE_KEY}.v40`)).toBeNull()
    expect(storage.getItem(`${SETTINGS_STORAGE_KEY}.v40.recovered`)).toBe(discarded)

    store.setState({ theme: 'light' })
    expect(opened(storage).getState().theme).toBe('light')

    const changed = savedAt(SETTINGS_VERSION, { theme: 'light' })
    changed.setItem(`${SETTINGS_STORAGE_KEY}.v40`, discarded)
    expect(opened(changed).getState().theme).toBe('light')
    expect(changed.getItem(`${SETTINGS_STORAGE_KEY}.v40`)).toBe(discarded)
  })
})

describe('settings version 81 to 82', () => {
  it('keeps the personal library row folded under its new name', () => {
    expect(
      personalLibraryFoldRenamed({ foldedSections: ['learn.own', 'songs.recent'] }),
    ).toStrictEqual({ foldedSections: ['learn.personal', 'songs.recent'] })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(personalLibraryFoldRenamed('broken')).toBe('broken')
  })
})

describe('settings version 82 to 83', () => {
  it('names chord symbols, the bars palette and its fold in the glossary’s words', () => {
    expect(
      barsAndChordSymbolsRenamed({
        scoreView: { chordNames: false, lyrics: true },
        paletteCategory: 'measures',
        foldedSections: ['palette.measures', 'palette.notes'],
      }),
    ).toStrictEqual({
      scoreView: { lyrics: true, chordSymbols: false },
      paletteCategory: 'bars',
      foldedSections: ['palette.bars', 'palette.notes'],
    })
  })

  it('leaves other categories and a save it cannot read as they are', () => {
    expect(barsAndChordSymbolsRenamed({ paletteCategory: 'notes' })).toStrictEqual({
      paletteCategory: 'notes',
    })
    expect(barsAndChordSymbolsRenamed('broken')).toBe('broken')
  })
})

describe('settings version 85 to 86', () => {
  it('keeps the playlist rows’ swipe actions under their new names', () => {
    expect(
      playlistBarsRenamed({
        locale: 'en',
        bars: {
          'select.songs': ['move'],
          'swipe.folders.leading': ['edit'],
          'swipe.folders.trailing': ['archive', 'delete'],
        },
      }),
    ).toStrictEqual({
      locale: 'en',
      bars: {
        'select.songs': ['move'],
        'swipe.playlists.leading': ['edit'],
        'swipe.playlists.trailing': ['archive', 'delete'],
      },
    })
  })

  it('reads a version-85 save forward, keeping the old save', () => {
    const saved = { bars: { 'swipe.folders.trailing': ['delete'] } }
    const storage = savedAt(85, saved)
    expect(opened(storage).getState().bars['swipe.playlists.trailing']).toEqual(['delete'])
    expect(storage.getItem(`${SETTINGS_STORAGE_KEY}.v85`)).toBe(
      JSON.stringify({ state: saved, version: 85 }),
    )
  })

  it('leaves a save it cannot read as it is', () => {
    expect(playlistBarsRenamed('broken')).toBe('broken')
    expect(playlistBarsRenamed({ bars: 'broken' })).toStrictEqual({ bars: 'broken' })
  })
})

describe('settings version 86 to 87', () => {
  it('names the recent palette tiles by their command, keeping catalogue marks', () => {
    expect(
      paletteNamesBecomeCommands({
        paletteRecent: ['quarter', 'articulation:staccato', 'slur', 'dynamic:mf', 'chord'],
      }),
    ).toStrictEqual({
      paletteRecent: [
        'score/value-quarter',
        'score/articulation-staccato',
        'score/line-slur',
        'dynamic:mf',
        'score/field-chord',
      ],
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(paletteNamesBecomeCommands('broken')).toBe('broken')
  })
})

describe('settings version 87 to 88', () => {
  const saved = {
    scoreView: { hands: false, angle: 'above', handsOnKeys: true, keys: true },
    chords: { labels: 'degrees', angle: 'seat', handsOnKeys: false },
    keyboard: { namedKeys: 'all' },
  }

  it('keeps the piano as it was drawn, now in one place', () => {
    expect(pianoViewInOnePlace(saved)).toStrictEqual({
      scoreView: { keys: true },
      chords: { labels: 'degrees' },
      keyboard: { namedKeys: 'all', view: '2d', hands: false, angle: 'above' },
    })
  })

  it('is read forward by the store', () => {
    expect(opened(savedAt(87, saved)).getState().keyboard).toMatchObject({
      namedKeys: 'all',
      view: '2d',
      hands: false,
      angle: 'above',
    })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(pianoViewInOnePlace('broken')).toBe('broken')
  })
})

describe('settings version 89 to 90', () => {
  it('starts with no keys of the person’s own, and leaves a save it cannot read as it is', () => {
    expect(chosenKeysAdded({ editorLetters: 'piano' })).toStrictEqual({
      editorLetters: 'piano',
      chosenKeys: { dorico: {}, piano: {} },
    })
    expect(chosenKeysAdded('broken')).toBe('broken')
  })
})

describe('settings version 88 to 89', () => {
  it('keeps the groups of the bars palette folded under their new names', () => {
    const saved = { foldedSections: ['measures/insert', 'tempo/tap', 7] }
    expect(barsGroupFoldsRenamed(saved)).toStrictEqual({
      foldedSections: ['bars/insert', 'tempo/tap', 7],
    })
    expect(barsGroupFoldsRenamed('broken')).toBe('broken')
  })
})
