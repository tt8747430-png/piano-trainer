import { beatsToTicks, midi, note, type Letter, spellChord, voiceChord } from '@piano/music'
import {
  PianoHands,
  ProgressionField,
  ChordFunctionTiles,
  type FunctionChord,
  SongChordList,
  type DrawnChord,
  OptionPicture,
} from '@piano/ui/music'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const LINE = 'I vi IV V'
const HELD = written(new Set([60, 64, 67].map(midi)), 'new Set([60, 64, 67].map(midi))', midi)
const NONE = written(new Set<ReturnType<typeof midi>>(), 'new Set()')
const NO_MARKS = written(new Map(), 'new Map()')
const CHORD: readonly (readonly [number, Letter, 1 | 3 | 5])[] = [
  [60, 'C', 1],
  [64, 'E', 3],
  [67, 'G', 5],
]
const PLAYED = CHORD.map(([key, letter, finger]) => ({
  midi: midi(key),
  spelled: note(letter),
  hand: 'rh' as const,
  finger,
  startTick: 0,
  durationTicks: beatsToTicks(4),
  velocity: 0.8,
}))
const FULL = { low: midi(48), high: midi(84) }
const SEAT: ComponentProps<typeof PianoHands>['angle'] = 'seat'
const TONES = spellChord(note('C'), 'maj7')
const voicedAs = (voicing: 'close' | 'drop2') =>
  written(
    voiceChord(TONES, voicing, 0),
    `voiceChord(spellChord(note('C'), 'maj7'), '${voicing}', 0)`,
    voiceChord,
    spellChord,
    note,
  )
const CLOSE = voicedAs('close')
const SPREAD = voicedAs('drop2')
const TYPED = { progression: LINE, musicKey: { tonic: note('C'), minor: false } }

const SILENT: number | null = null
const FUNCTIONS: readonly FunctionChord[] = [
  { numeral: 'I', chord: 'C', role: { role: 'home' } },
  { numeral: 'IV', chord: 'F', role: { role: 'away' } },
  { numeral: 'V', chord: 'G', role: { role: 'tension' } },
]

const SOUNDING = 'C'
const SONG_CHORDS: readonly DrawnChord[] = [
  {
    symbol: 'C',
    keys: [midi(60), midi(64), midi(67)],
    ring: null,
    notes: [note('C'), note('E'), note('G')],
  },
  {
    symbol: 'Am',
    keys: [midi(57), midi(60), midi(64)],
    ring: null,
    notes: [note('A'), note('C'), note('E')],
  },
  {
    symbol: 'F',
    keys: [midi(53), midi(57), midi(60)],
    ring: null,
    notes: [note('F'), note('A'), note('C')],
  },
  {
    symbol: 'G',
    keys: [midi(55), midi(59), midi(62)],
    ring: null,
    notes: [note('G'), note('B'), note('D')],
  },
]

export function Chords() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PianoHands">
        <Live start={SEAT} wide>
          {(angle, set) => (
            <PianoHands
              angle={angle}
              height={280}
              notes={PLAYED}
              perSecond={1}
              now={written(() => 0, '() => 0')}
              handsShown
              playing={false}
              held={HELD}
              marks={NO_MARKS}
              wrong={NONE}
              faded={null}
              range={FULL}
              onShowKeys={nothing}
              onAngle={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="OptionPicture">
        <Show title={t('words.hands')}>
          <OptionPicture of="both" />
          <OptionPicture of="lh" />
          <OptionPicture of="rh" />
        </Show>
        <Show title={t('words.keyboard')}>
          <OptionPicture of="keys" />
          <OptionPicture of="hands" />
        </Show>
        <Show title={t('shows.inversions')}>
          <OptionPicture of={{ inversion: 0, notes: 3 }} />
          <OptionPicture of={{ inversion: 1, notes: 3 }} />
          <OptionPicture of={{ inversion: 2, notes: 3 }} />
        </Show>
        <Show title={t('shows.voicings')}>
          <OptionPicture of={{ voicing: CLOSE }} />
          <OptionPicture of={{ voicing: SPREAD }} />
        </Show>
      </Specimen>
      <Specimen name="SongChordList">
        <Live start={SOUNDING} wide>
          {(sounding, set) => (
            <SongChordList chords={SONG_CHORDS} sounding={sounding} onChord={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="ChordFunctionTiles">
        <Live start={SILENT} wide>
          {(sounding: number | null, set) => (
            <ChordFunctionTiles
              label={t('words.chords')}
              chords={FUNCTIONS}
              sounding={sounding}
              onPlay={(place) => set(sounding === place ? null : place)}
              legend
            />
          )}
        </Live>
        <Show title={t('shows.still')}>
          <ChordFunctionTiles label={t('words.chords')} chords={FUNCTIONS} />
        </Show>
      </Specimen>
      <Specimen name="ProgressionField">
        <Live start={TYPED} wide>
          {(now, set) => (
            <ProgressionField
              {...now}
              inMode={false}
              onChange={(progression, musicKey) => set({ progression, musicKey })}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
