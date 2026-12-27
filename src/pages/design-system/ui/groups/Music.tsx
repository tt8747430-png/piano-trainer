import { useTranslation } from 'react-i18next'
import { midi } from '@/shared/lib/music'
import { ChordButton, ChordText, KeyDiagram, MiniKeys, PianoKeyboard } from '@/shared/ui'
import { Live, Show, Specimen } from '../Specimen'

const CHORD = [60, 64, 67, 71].map(midi)
const RANGE = { from: midi(60), to: midi(83) }

export function Music() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PianoKeyboard" about={t('about.PianoKeyboard')}>
        <Show wide>
          <PianoKeyboard range={RANGE} height={160} onKeyPress={() => undefined} />
        </Show>
      </Specimen>
      <Specimen name="KeyDiagram" about={t('about.KeyDiagram')}>
        <Show>
          <div className="w-72">
            <KeyDiagram keys={CHORD} range={RANGE} label={t('words.chord')} />
          </div>
        </Show>
      </Specimen>
      <Specimen name="MiniKeys" about={t('about.MiniKeys')}>
        <Show>
          <MiniKeys keys={CHORD} />
          <MiniKeys keys={CHORD} sounding />
        </Show>
      </Specimen>
      <Specimen name="ChordButton" about={t('about.ChordButton')}>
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
      <Specimen name="ChordText" about={t('about.ChordText')}>
        <Show>
          <ChordText symbol={t('words.chord')} />
        </Show>
      </Specimen>
    </>
  )
}
