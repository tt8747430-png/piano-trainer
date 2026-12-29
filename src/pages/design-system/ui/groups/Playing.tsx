import { PERFORMANCE } from '../../model/example-song'
import { useTranslation } from 'react-i18next'
import { chordSymbol, midi, note, parseNumerals, type Midi } from '@piano/music'
import type { KeyMark } from '@piano/ui/music'
import {
  chordsMusic,
  progressionRow,
  MidiSettings,
  Piano,
  PianoSettings,
  WrittenMusic,
} from '@/features/playback'
import { declaration, written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const C_MAJOR = { tonic: note('C'), minor: false }
const NOTES = written(PERFORMANCE.notes, (print) => `${print(PERFORMANCE)}.notes`)
const TICK = written(() => 0, '() => 0')
const RANGE = { from: midi(60), to: midi(83) }
const CHORD_TONES = new Map<Midi, KeyMark>([
  [midi(48), { tone: 'root', note: note('C'), finger: { hand: 'lh', number: 5 } }],
  [midi(55), { tone: '5th', note: note('G'), finger: { hand: 'lh', number: 1 } }],
  [midi(64), { tone: '3rd', note: note('E'), finger: { hand: 'rh', number: 1 } }],
  [midi(67), { tone: '5th', note: note('G'), finger: { hand: 'rh', number: 2 } }],
  [midi(71), { tone: '7th', note: note('B'), finger: { hand: 'rh', number: 4 } }],
])
const FIRST_BEAT = new Map<Midi, KeyMark>([
  [midi(48), { tone: 'lh', note: note('C'), finger: { hand: 'lh', number: 5 } }],
  [midi(76), { tone: 'rh', note: note('E'), finger: { hand: 'rh', number: 3 } }],
])
const CHORD_RANGE = { from: midi(48), to: midi(83) }
const TWO_HANDS = new Map<Midi, KeyMark>([
  [midi(60), { tone: 'lh', note: note('C') }],
  [midi(64), { tone: 'lh', note: note('E') }],
  [midi(67), { tone: 'lh', note: note('G') }],
  [midi(72), { tone: 'rh', note: note('C') }],
  [midi(76), { tone: 'rh', note: note('E') }],
  [midi(79), { tone: 'staff', note: note('G') }],
])
const ANSWER = new Map<Midi, KeyMark>([
  [midi(60), { tone: 'tonic', note: note('C') }],
  [midi(64), { tone: 'scale', note: note('E') }],
  [midi(67), { tone: 'scale', note: note('G'), state: 'missing' }],
])
const WRONG_KEYS = new Set([midi(66)])
const CHOSEN = new Set([midi(60), midi(64)])

const NUMERALS = 'I vi IV V'
const KEYS = [
  [60, 64, 67],
  [57, 60, 64],
  [53, 57, 60],
  [55, 59, 62],
]
const LINE = chordsMusic(
  progressionRow(parseNumerals(NUMERALS) ?? [], C_MAJOR, 'triads').map(({ chord }, place) => ({
    chord,
    symbol: chordSymbol(chord),
    hands: { lh: [], rh: KEYS[place]?.map(midi) ?? [] },
  })),
  { key: C_MAJOR },
)
const MUSIC = written(
  LINE,
  'music',
  declaration(
    (print) => `const key = ${print(C_MAJOR)}
const row = progressionRow(parseNumerals(${print(NUMERALS)}) ?? [], key, 'triads')
const keys = ${print(KEYS)}
const music = chordsMusic(
  row.map(({ chord }, place) => ({
    chord,
    symbol: chordSymbol(chord),
    hands: { lh: [], rh: keys[place]?.map(midi) ?? [] },
  })),
  { key },
)`,
    progressionRow,
    parseNumerals,
    chordsMusic,
    chordSymbol,
    midi,
  ),
)

export function Playing() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Piano">
        <Show title={t('shows.pianoPage')} wide>
          <Piano place="page" range={CHORD_RANGE} marks={CHORD_TONES} className="mx-0" />
        </Show>
        <Show title={t('shows.pianoPanel')} wide>
          <Piano
            place="panel"
            range={CHORD_RANGE}
            height={217}
            marks={FIRST_BEAT}
            music={{ notes: NOTES, tick: TICK, perSecond: 1, playing: false }}
          />
        </Show>
        <Show title={t('shows.pianoDock')} wide>
          <div className="relative h-60 overflow-clip contain-layout [--panel-sidebar:0px]">
            <Piano place="dock" range={RANGE} marks={TWO_HANDS} />
          </div>
        </Show>
        <Show title={t('shows.pianoExample')} wide>
          <Piano place="example" marks={ANSWER} />
        </Show>
        <Show title={t('shows.pianoChoosing')} wide>
          <Piano range={RANGE} height={150} selected={CHOSEN} onKeyPress={nothing} />
        </Show>
        <Show title={t('shows.pianoChecked')} wide>
          <Piano range={RANGE} height={150} marks={ANSWER} wrong={WRONG_KEYS} />
        </Show>
      </Specimen>
      <Specimen name="PianoSettings">
        <Live start={true}>{(shown, set) => <PianoSettings shown={shown} onShown={set} />}</Live>
      </Specimen>
      <Specimen name="MidiSettings">
        <Show wide>
          <MidiSettings />
        </Show>
      </Specimen>
      <Specimen name="WrittenMusic">
        <Show wide>
          <WrittenMusic music={MUSIC} tempo={80} title={t('words.ode')} />
        </Show>
      </Specimen>
    </>
  )
}
