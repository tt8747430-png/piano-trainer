import { PERFORMANCE } from '../../model/example-song'
import { useTranslation } from 'react-i18next'
import { chordSymbol, midi, note, parseNumerals, type Midi } from '@piano/music'
import { notate } from '@piano/music/notation'
import type { KeyMark, ShownKeys } from '@piano/ui/music'
import {
  PlayableProgression,
  chordsMusic,
  MidiSettings,
  Piano,
  PianoSettings,
  type PianoShown,
  type HandsOnPiano,
  progressionRow,
  ProgressionPlayRow,
  ProgressionFunctions,
  ProgressionStaff,
  TappableStaff,
} from '@/features/playback'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const C_MAJOR = { tonic: note('C'), minor: false }
const KEYS = [60, 64, 67].map(midi)
const CHORD: ShownKeys = written({ keys: KEYS, marks: new Map() }, 'cMajor')
const HELD = written(new Set(KEYS), 'held')
const NOTES = written(PERFORMANCE.notes, 'performance.notes')
const ANGLE: NonNullable<HandsOnPiano['angle']> = 'seat'
const HANDS: PianoShown = 'hands'
const RANGE = { from: midi(60), to: midi(83) }
const CHORD_TONES = new Map<Midi, KeyMark>([
  [midi(60), { tone: 'root', label: note('C') }],
  [midi(64), { tone: '3rd', label: note('E') }],
  [midi(67), { tone: '5th', label: note('G') }],
  [midi(71), { tone: '7th', label: note('B') }],
])
const TWO_HANDS = new Map<Midi, KeyMark>([
  [midi(60), { tone: 'lh', label: '5' }],
  [midi(64), { tone: 'lh', label: '3' }],
  [midi(67), { tone: 'lh', label: '1' }],
  [midi(72), { tone: 'rh', label: '1' }],
  [midi(76), { tone: 'rh', label: '3' }],
  [midi(79), { tone: 'rh', label: '5' }],
])
const RIGHT_KEYS = new Set([midi(60), midi(64)])
const WRONG_KEYS = new Set([midi(66)])

const ROW = written(
  progressionRow(parseNumerals('I vi IV V') ?? [], C_MAJOR, 'triads'),
  "progressionRow(parseNumerals('I vi IV V') ?? [], key, 'triads')",
  progressionRow,
  parseNumerals,
)
const ROW_SAID = ROW.map(({ chord }) => chordSymbol(chord)).join(' ')
const LINE = chordsMusic(
  ROW.map(({ chord }, place) => ({
    chord,
    symbol: chordSymbol(chord),
    keys:
      [
        [60, 64, 67],
        [57, 60, 64],
        [53, 57, 60],
        [55, 59, 62],
      ][place]?.map(midi) ?? [],
  })),
  { key: C_MAJOR },
)
const MUSIC = written(LINE, 'music')
const SCORE = written(notate(LINE), 'notate(music)', notate)

export function Playing() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Piano">
        <Show wide>
          <Piano range={RANGE} marks={CHORD_TONES} height={150} />
        </Show>
        <Show title={t('shows.inAnExample')} wide>
          <Piano place="example" {...CHORD} />
        </Show>
        <Show title={t('shows.twoHands')} wide>
          <Piano range={RANGE} height={150} marks={TWO_HANDS} />
        </Show>
        <Show title={t('shows.playedKeys')} wide>
          <Piano range={RANGE} height={150} lit={RIGHT_KEYS} wrong={WRONG_KEYS} />
        </Show>
        <Live title={t('words.hands')} start={ANGLE} wide>
          {(angle, set) => (
            <Piano
              range={RANGE}
              height={280}
              hands={{
                notes: NOTES,
                held: HELD,
                handsShown: true,
                angle,
                onAngle: set,
                onShowKeys: nothing,
              }}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="PianoSettings">
        <Live start={HANDS}>{(shown, set) => <PianoSettings shown={shown} onShown={set} />}</Live>
      </Specimen>
      <Specimen name="MidiSettings">
        <Show wide>
          <MidiSettings />
        </Show>
      </Specimen>
      <Specimen name="TappableStaff">
        <Show wide>
          <TappableStaff music={MUSIC} score={SCORE} tempo={80} />
        </Show>
      </Specimen>
      <Specimen name="PlayableProgression">
        <Show wide>
          <PlayableProgression chords={ROW} musicKey={C_MAJOR} onShow={nothing}>
            <ProgressionStaff />
          </PlayableProgression>
          <PlayableProgression chords={ROW} musicKey={C_MAJOR} onShow={nothing}>
            <ProgressionFunctions />
          </PlayableProgression>
          <PlayableProgression chords={ROW} musicKey={C_MAJOR} onShow={nothing}>
            <ProgressionPlayRow title={t('words.progression')} detail={ROW_SAID} />
          </PlayableProgression>
        </Show>
      </Specimen>
    </>
  )
}
