import { describe, expect, it } from 'vitest'
import {
  CHORD_SHEETS_STORAGE_KEY,
  createChordSheetsStore,
  DEFAULT_SHEET_SETTINGS,
} from '@/entities/chord-sheet'
import { createMemoryStorage } from '@/shared/lib'
import { catalogPatterns, styleBook } from '@/entities/pattern'
import { textToSheet } from '@/shared/lib/arrangement'
import { songShelves } from './app-songs'
import { bandMidi, writtenPiano } from './engine'

const WRITTEN = [
  'C 4/4; verse: C | Am | F | G; chorus x2: F | G | C | C',
  'G 3/4; intro i1: G | D; verse x3 v2 mAB- fill: G D Em C; chorus v3 break e2: C:2 D:1 | G:6',
  'Bb 6/8; verse: Bb | Gm:3 F:3; bridge x2 v4 i2 mDC: Eb | F7',
  'F#m 12/8; verse: F#m | E/G# | D:6 E:6; outro e3: Bm7 | C#7sus4',
  'D 2/4; preChorus: D:1 A:1 | Bm:3; ending x4 m--C: G | A:4',
  'Eb 4/4; interlude: Ebmaj7 Cm7 Fm7 Bb7; solo x2 v2: Abmaj7:8; verse',
]

const shelved = songShelves().flatMap((shelf) => shelf.songs.map((song) => song.text))
const TEXTS = [...WRITTEN, ...shelved]

const styles = styleBook(catalogPatterns.items()).styles.slice(0, 2)

function fingerprint(bytes: ArrayLike<number>): string {
  let hash = 0x811c9dc5
  for (let at = 0; at < bytes.length; at += 1) {
    hash ^= bytes[at] ?? 0
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return `${bytes.length}:${hash.toString(16)}`
}

const NAMES = { piano: 'Piano', bass: 'Bass', drums: 'Drums' }

const SAVED = {
  state: {
    scratch: { text: 'A 4/4; verse x2 v3: A | D E', style: 'pattern:my-1', tempo: 70 },
    mine: [
      {
        id: 'sheet-1',
        name: 'Sunday set',
        text: 'G 4/4; intro i2: G | C; verse mA-B fill: G D Em C; ending e1: G',
        draft: 'G 4/4; verse x2 break: G D | Em C',
        tempo: 72,
      },
      { id: 'sheet-2', name: 'Waltz', text: 'F 3/4; verse: F | C7:6', tempo: 120 },
    ],
    nextId: 3,
  },
  version: 1,
}

interface Played {
  readonly name: string
  readonly text: string
  readonly style: string
  readonly tempo: number
  readonly settings: typeof DEFAULT_SHEET_SETTINGS
}

function savedSheets(): Played[] {
  const storage = createMemoryStorage()
  storage.setItem(CHORD_SHEETS_STORAGE_KEY, JSON.stringify(SAVED))
  const state = createChordSheetsStore({ storage, otherTabs: new EventTarget() }).getState()
  return [
    { name: 'in hand', ...state.scratch },
    ...state.sheets.flatMap((sheet) => [
      sheet,
      ...(sheet.draft === null
        ? []
        : [{ ...sheet, name: `${sheet.name}, edited`, text: sheet.draft }]),
    ]),
  ].map(({ name, text, style, tempo, settings }) => ({ name, text, style, tempo, settings }))
}

function heardOf(text: string, tempo = 96, settings = DEFAULT_SHEET_SETTINGS) {
  const sheet = textToSheet(text)
  if (!sheet) throw new Error(`no sheet in ${text}`)
  return styles.map((style) => {
    const plan = { sheet, style, tempo, settings }
    const piano = writtenPiano(sheet, style, false)?.notes.flatMap((note) => [
      note.midi,
      note.startTick,
      note.durationTicks,
    ])
    return {
      style: style.id,
      band: fingerprint(bandMidi(plan, 'Checked', NAMES)),
      block: fingerprint(bandMidi({ ...plan, block: true }, 'Checked', NAMES)),
      piano: fingerprint(piano ?? []),
    }
  })
}

describe('every built-in and written chord sheet played by the band', () => {
  it.each(TEXTS)('plays %s as it did before', (text) => {
    expect(heardOf(text)).toMatchSnapshot()
  })
})

describe('a learner’s saved chord sheets played by the band', () => {
  it('plays each as it did before', () => {
    expect(
      savedSheets().map(({ name, text, style, tempo, settings }) => ({
        name,
        style,
        tempo,
        settings,
        heard: heardOf(text, tempo, settings),
      })),
    ).toMatchSnapshot()
  })
})
