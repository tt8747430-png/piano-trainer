import { ChordSymbol, KeyDiagram, ChordDiagram, WeekKeys, type DrawnChord } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { midi, note } from '@piano/music'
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

export function Music() {
  const { t } = useTranslation('design')
  return (
    <>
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
