import { defaultPattern } from '@/entities/pattern'
import {
  keyText,
  personalSongId,
  songTitle,
  type PersonalSongId,
  type PieceMusic,
  type PiecesStore,
  writeBar,
  writeHand,
  writeStaff,
} from '@/entities/piece'
import type { LocalText } from '@/shared/i18n'
import {
  beatsPerBar,
  beatsToTicks,
  CLEFS,
  meterParts,
  type Clef,
  type Key,
  type Meter,
  type TempoUnit,
} from '@/shared/lib/music'
import type { NoteRange } from '@/shared/lib/notation'
import instruments from './data/instruments.json'

export interface Instrument {
  readonly clef: Clef
  readonly lower?: Clef
  readonly range: NoteRange
  readonly transposition?: number
  readonly name: LocalText
}

export type InstrumentId = string

function clefOf(instrument: string, value: string): Clef {
  const clef = CLEFS.find((each) => each === value)
  if (!clef) throw new Error(`Instrument "${instrument}": no clef "${value}"`)
  return clef
}

function rangeOf(instrument: string, [low, high]: readonly number[]): readonly [number, number] {
  if (low === undefined || high === undefined || low > high)
    throw new Error(`Instrument "${instrument}": its range runs backwards`)
  return [low, high]
}

const INSTRUMENTS_BY_ID: Readonly<Record<InstrumentId, Instrument>> = Object.fromEntries(
  instruments.map((row) => [
    row.id,
    {
      clef: clefOf(row.id, row.clef),
      ...('lower' in row && row.lower ? { lower: clefOf(row.id, row.lower) } : {}),
      range: {
        comfortable: rangeOf(row.id, row.range.comfortable),
        professional: rangeOf(row.id, row.range.professional),
      },
      ...('transposition' in row && row.transposition ? { transposition: row.transposition } : {}),
      name: row.name,
    },
  ]),
)
export const INSTRUMENT_IDS: readonly InstrumentId[] = instruments.map((row) => row.id)

export function instrumentInfo(instrument: InstrumentId): Instrument {
  const found = INSTRUMENTS_BY_ID[instrument]
  if (!found) throw new Error(`No instrument "${instrument}"`)
  return found
}

export const transpositionOf = (instrument: InstrumentId): number =>
  instrumentInfo(instrument).transposition ?? 0
export const lowerClefOf = (instrument: InstrumentId): Clef | undefined =>
  instrumentInfo(instrument).lower

export interface ScoreStaves {
  readonly piano: boolean
  readonly instruments: readonly InstrumentId[]
}

export const PIANO_ONLY: ScoreStaves = { piano: true, instruments: [] }

export interface SongStart {
  readonly staves?: ScoreStaves
  readonly tempo?: number
  readonly tempoUnit?: TempoUnit
  readonly bars?: number
  readonly timeSymbol?: boolean
  readonly pickup?: number
  readonly tempoText?: string | null
}

interface SongDraft extends SongStart {
  readonly title: string
  readonly key: Key
  readonly meter: Meter
}

export const START_BARS = 8
export const START_TEMPO = 80

export function chartStart(
  key: Key,
  meter: Meter,
  {
    staves = PIANO_ONLY,
    tempo = START_TEMPO,
    tempoUnit,
    bars: count = START_BARS,
    timeSymbol = false,
    pickup = 0,
    tempoText,
  }: SongStart = {},
): PieceMusic {
  const beats = beatsPerBar(meter)
  const ticks = beatsToTicks(beats)
  const written = meterParts(meter).count
  const upbeat = pickup > 0 && pickup < written ? (beats * pickup) / written : 0
  const whole = Array.from({ length: Math.max(1, Math.round(count)) }, () => ticks)
  const bars = upbeat > 0 ? [beatsToTicks(upbeat), ...whole] : whole
  const silent = writeHand(
    bars.map(() => []),
    bars,
  )
  const bar = writeBar({ chords: [], beats }, meter)
  const first = upbeat > 0 ? [writeBar({ chords: [], beats: upbeat }, meter)] : []
  const rest = writeStaff([], [{ startTick: 0, ticks: bars[0] ?? ticks }])
  return {
    key: keyText(key),
    meter,
    ...(timeSymbol && (meter === '4/4' || meter === '2/2') ? { timeSymbol: true as const } : {}),
    tempo,
    ...(tempoUnit && tempoUnit !== '4' ? { tempoUnit } : {}),
    ...(tempoText?.trim() ? { tempoText: tempoText.trim().slice(0, 40) } : {}),
    pattern: defaultPattern('song'),
    sections: [{ kind: 'verse', lines: [[...first, ...whole.map(() => bar)].join(' ')] }],
    ...(staves.instruments.length > 0
      ? {
          staves: [...staves.instruments]
            .sort((a, b) => INSTRUMENT_IDS.indexOf(a) - INSTRUMENT_IDS.indexOf(b))
            .map((instrument) => {
              const { clef, name } = instrumentInfo(instrument)
              const shift = transpositionOf(instrument)
              return {
                name,
                ...(clef === 'treble' ? {} : { clef }),
                ...(shift ? { transposition: shift } : {}),
                notes: rest,
              }
            }),
        }
      : {}),
    ...(staves.piano ? {} : { leadSheet: true }),
    hands: { rh: silent, lh: silent },
  }
}

export function makeSong(store: PiecesStore, draft: SongDraft): PersonalSongId | null {
  const title = songTitle(draft.title)
  if (!title) return null
  const { songs, nextSong, newLayout } = store.getState()
  const id = personalSongId(nextSong)
  store.setState({
    songs: [
      ...songs,
      {
        id,
        title,
        added: new Date().toISOString(),
        ...chartStart(draft.key, draft.meter, draft),
        ...(newLayout?.notation ? { notation: newLayout.notation } : {}),
        ...(newLayout?.format ? { layouts: { score: newLayout.format } } : {}),
      },
    ],
    nextSong: nextSong + 1,
  })
  return id
}
