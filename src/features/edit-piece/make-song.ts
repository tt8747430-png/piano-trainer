import {
  keyText,
  ownSongId,
  songTitle,
  type OwnSongId,
  type PieceMusic,
  type PiecesStore,
  type SharedSong,
  writeBar,
  writeHand,
  writeStaff,
} from '@/entities/piece'
import type { LocalText } from '@/shared/i18n'
import {
  beatsPerBar,
  beatsToTicks,
  meterParts,
  type Clef,
  type Key,
  type Meter,
  type TempoUnit,
} from '@/shared/lib/music'

export const VOICES = {
  voice: { clef: 'treble', name: { en: 'Voice', ru: 'Голос' } },
  soprano: { clef: 'treble', name: { en: 'Soprano', ru: 'Сопрано' } },
  alto: { clef: 'treble', name: { en: 'Alto', ru: 'Альт' } },
  tenor: { clef: 'treble-8vb', name: { en: 'Tenor', ru: 'Тенор' } },
  baritone: { clef: 'bass', name: { en: 'Baritone', ru: 'Баритон' } },
  bass: { clef: 'bass', name: { en: 'Bass', ru: 'Бас' } },
} as const satisfies Record<string, { clef: Clef; name: LocalText }>
export type VoiceId = keyof typeof VOICES
export const VOICE_IDS = Object.keys(VOICES).filter((key): key is VoiceId => key in VOICES)

export const SINGLE_STAVES_MAX = 8

export interface ScoreStaves {
  readonly piano: boolean
  readonly voices: readonly VoiceId[]
}

export const PIANO_ONLY: ScoreStaves = { piano: true, voices: [] }

export const isScoreStaves = ({ piano, voices }: ScoreStaves): boolean =>
  piano ? voices.length <= SINGLE_STAVES_MAX : voices.length === 1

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
    pattern: 'r1',
    sections: [{ kind: 'verse', lines: [[...first, ...whole.map(() => bar)].join(' ')] }],
    ...(staves.voices.length > 0
      ? {
          staves: [...staves.voices]
            .sort((a, b) => VOICE_IDS.indexOf(a) - VOICE_IDS.indexOf(b))
            .map((voice) => {
              const { clef, name } = VOICES[voice]
              return { name, ...(clef === 'treble' ? {} : { clef }), notes: rest }
            }),
        }
      : {}),
    ...(staves.piano ? {} : { leadSheet: true }),
    hands: { rh: silent, lh: silent },
  }
}

export function makeSong(store: PiecesStore, draft: SongDraft): OwnSongId | null {
  const title = songTitle(draft.title)
  if (!title) return null
  const { songs, nextSong, newLayout } = store.getState()
  const id = ownSongId(nextSong)
  store.setState({
    songs: [
      ...songs,
      {
        id,
        title,
        added: new Date().toISOString(),
        ...chartStart(draft.key, draft.meter, draft),
        ...(newLayout ? { layout: newLayout } : {}),
      },
    ],
    nextSong: nextSong + 1,
  })
  return id
}

export function addSong(
  store: PiecesStore,
  song: SharedSong,
  author?: string,
  publicId?: string,
): OwnSongId {
  const { songs, nextSong } = store.getState()
  const id = ownSongId(nextSong)
  store.setState({
    songs: [
      ...songs,
      {
        id,
        title: song.title,
        added: new Date().toISOString(),
        ...song.music,
        ...(author ? { author } : {}),
        ...(publicId ? { publicId } : {}),
      },
    ],
    nextSong: nextSong + 1,
  })
  return id
}
