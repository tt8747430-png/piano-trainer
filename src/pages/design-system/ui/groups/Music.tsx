import {
  ChordSymbol,
  KeyDiagram,
  PianoKeyboard,
  ChordDiagram,
  WeekKeys,
  type DrawnChord,
  type KeyMark,
} from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { midi, note, type Midi } from '@piano/music'
import { Show, Specimen } from '../Specimen'

const CHORD = [60, 64, 67, 71].map(midi)
const WEEK = [4, 0, 12, 7, 0, 10, 6]
const weekOf = (minutes: readonly number[]) =>
  minutes.map((played, at) => ({
    id: String(at),
    letter: String(at + 1),
    said: String(played),
    figure: played > 0 ? String(played) : null,
    share: played / 10,
    today: at === 6,
  }))
const RANGE = { from: midi(60), to: midi(83) }

const C_CHORD: DrawnChord = {
  symbol: 'C',
  keys: [midi(60), midi(64), midi(67)],
  ring: null,
  notes: [note('C'), note('E'), note('G')],
}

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
const D_MAJOR = new Map<Midi, KeyMark>(
  [62, 64, 66, 67, 69, 71, 73, 74].map((key) => [
    midi(key),
    { tone: key % 12 === 2 ? 'tonic' : 'scale' },
  ]),
)
const RIGHT_KEYS = new Set([midi(60), midi(64)])
const WRONG_KEYS = new Set([midi(66)])

export function Music() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PianoKeyboard">
        <Show wide>
          <PianoKeyboard range={RANGE} height={160} onKeyPress={() => undefined} />
        </Show>
        <Show title={t('shows.chordTones')} wide>
          <PianoKeyboard
            range={RANGE}
            height={160}
            marks={CHORD_TONES}
            onKeyPress={() => undefined}
          />
        </Show>
        <Show title={t('shows.twoHands')} wide>
          <PianoKeyboard
            range={RANGE}
            height={160}
            marks={TWO_HANDS}
            onKeyPress={() => undefined}
          />
        </Show>
        <Show title={t('shows.scale')} wide>
          <PianoKeyboard range={RANGE} height={160} marks={D_MAJOR} onKeyPress={() => undefined} />
        </Show>
        <Show title={t('shows.playedKeys')} wide>
          <PianoKeyboard
            range={RANGE}
            height={160}
            lit={RIGHT_KEYS}
            wrong={WRONG_KEYS}
            onKeyPress={() => undefined}
          />
        </Show>
      </Specimen>
      <Specimen name="KeyDiagram">
        <Show>
          <div className="w-72">
            <KeyDiagram keys={CHORD} range={RANGE} label={t('words.chord')} />
          </div>
        </Show>
        <Show title={t('shows.inARow')}>
          <KeyDiagram keys={CHORD} marks="filled" />
          <KeyDiagram keys={CHORD} marks="filled" sounding />
        </Show>
      </Specimen>
      <Specimen name="WeekKeys">
        <Show title={t('shows.weekPlayed')}>
          <div className="w-80">
            <WeekKeys days={weekOf(WEEK)} />
          </div>
        </Show>
        <Show title={t('shows.weekEmpty')}>
          <div className="w-80">
            <WeekKeys days={weekOf(WEEK.map(() => 0))} />
          </div>
        </Show>
      </Specimen>
      <Specimen name="ChordDiagram">
        <Show>
          <ChordDiagram chord={C_CHORD} />
        </Show>
      </Specimen>
      <Specimen name="ChordSymbol">
        <Show>
          <p className="text-3xl font-semibold">
            <ChordSymbol symbol={t('words.chord')} />
          </p>
        </Show>
        <Show title={t('shows.alteredChord')}>
          <p className="text-3xl font-semibold">
            <ChordSymbol symbol="F#7(#11)/A#" />
          </p>
        </Show>
        <Show title={t('shows.romanNumeral')}>
          <p className="text-3xl font-semibold">
            <ChordSymbol symbol="vii°7/V" />
          </p>
        </Show>
      </Specimen>
    </>
  )
}
