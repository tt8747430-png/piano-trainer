import { PERFORMANCE } from '../../model/example-song'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { chordSymbol, midi, note, parseNumerals } from '@piano/music'
import { notate } from '@piano/music/notation'
import type { ShownKeys } from '@piano/ui/music'
import { Button } from '@piano/ui/primitives/button'
import {
  PlayableProgression,
  chordsMusic,
  ExampleKeyboard,
  LiveHands,
  LiveKeyboard,
  ConnectMidiPiano,
  MidiSettingsRows,
  PianoSheet,
  progressionRow,
  ProgressionPlayRow,
  ProgressionFunctions,
  ProgressionStaff,
  ScreenKeyboard,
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
const ANGLE: NonNullable<ComponentProps<typeof LiveHands>['angle']> = 'seat'
const RANGE = { from: midi(48), to: midi(72) }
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
const PIANO = { keys: true, hands: false }
const at = written(() => 0, '() => audio.currentTime')
const LABELS: NonNullable<ComponentProps<typeof PianoSheet>['labels']>['value'] = 'none'

export function Playing() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="LiveKeyboard">
        <Show wide>
          <LiveKeyboard range={RANGE} marks={CHORD.marks} height={150} />
        </Show>
      </Specimen>
      <Specimen name="ScreenKeyboard">
        <Show wide>
          <ScreenKeyboard shown={CHORD} place="page" sized={150} />
        </Show>
      </Specimen>
      <Specimen name="ExampleKeyboard">
        <Show wide>
          <ExampleKeyboard shown={CHORD} />
        </Show>
      </Specimen>
      <Specimen name="LiveHands">
        <Live start={ANGLE} wide>
          {(angle, set) => (
            <LiveHands
              height={280}
              notes={NOTES}
              perSecond={1}
              now={at}
              playing={false}
              held={HELD}
              marks={CHORD.marks}
              wrong={undefined}
              faded={null}
              range={{ low: RANGE.from, high: RANGE.to }}
              handsShown
              angle={angle}
              onAngle={set}
              onShowKeys={nothing}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="PianoSheet">
        <Live start={PIANO}>
          {(shown, set) => (
            <PianoSheet
              keys={shown.keys}
              onKeys={(keys) => set({ ...shown, keys })}
              hands={shown.hands}
              onHands={(hands) => set({ ...shown, hands })}
              labels={{ value: LABELS, onChange: nothing }}
              trigger={<Button variant="outline">{t('words.keyboard')}</Button>}
              midi={t('words.notConnected')}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="MidiSettingsRows">
        <Show wide>
          <MidiSettingsRows />
        </Show>
      </Specimen>
      <Specimen name="ConnectMidiPiano">
        <Show>
          <ConnectMidiPiano />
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
