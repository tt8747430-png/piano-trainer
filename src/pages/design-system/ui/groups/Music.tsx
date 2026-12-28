import {
  ChordButton,
  ChordSymbol,
  KeyDiagram,
  PianoKeyboard,
  ChordDiagram,
  type DrawnChord,
} from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { midi, note } from '@piano/music'
import { Live, Show, Specimen } from '../Specimen'

const CHORD = [60, 64, 67, 71].map(midi)
const RANGE = { from: midi(60), to: midi(83) }

const C_CHORD: DrawnChord = {
  symbol: 'C',
  keys: [midi(60), midi(64), midi(67)],
  ring: null,
  notes: [note('C'), note('E'), note('G')],
}

export function Music() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PianoKeyboard">
        <Show wide>
          <PianoKeyboard range={RANGE} height={160} onKeyPress={() => undefined} />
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
      <Specimen name="ChordDiagram">
        <Show>
          <ChordDiagram chord={C_CHORD} />
        </Show>
      </Specimen>
      <Specimen name="ChordButton">
        <Live start={false}>
          {(playing, set) => (
            <ChordButton
              symbol={t('words.chord')}
              numeral="I"
              playing={playing}
              onClick={() => set(!playing)}
            />
          )}
        </Live>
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
