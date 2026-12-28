import { note, pitchClass, type Key, type SpelledNote } from '@piano/music'
import { Group } from '@piano/ui'
import {
  ClefSign,
  KeyPicker,
  KeysChecklist,
  KeySignaturePicker,
  MarkStepper,
  NotePicker,
  PickerActions,
  PickerCell,
  PickerGrid,
  PitchPicker,
  RootGrid,
  SignPicker,
  TempoField,
  TimeSignatureTiles,
  TimeSignatureWheels,
  UnitNote,
  type TempoValue,
  type TimeSignatureValue,
} from '@piano/ui/music'
import { Button } from '@piano/ui/primitives/button'
import { useTranslation } from 'react-i18next'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const C_MAJOR: Key = { tonic: note('C'), minor: false }
const KEYS: readonly Key[] = [C_MAJOR, { tonic: note('G'), minor: false }]
const ROOT: SpelledNote = note('C')
const TEMPO: TempoValue = { mark: 96, unit: '4', text: null }
const TIME: TimeSignatureValue = { meter: '4/4', symbol: false }
const UNITS = ['4', '8', '4.', '2'] as const

export function Pickers() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="KeyPicker">
        <Live start={C_MAJOR}>{(value, set) => <KeyPicker value={value} onChange={set} />}</Live>
      </Specimen>
      <Specimen name="KeySignaturePicker">
        <Live start={C_MAJOR} wide>
          {(value, set) => <KeySignaturePicker value={value} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="KeysChecklist">
        <Live start={KEYS} wide>
          {(value, set) => (
            <Group>
              <KeysChecklist label={t('words.keys')} value={value} onChange={set} />
            </Group>
          )}
        </Live>
      </Specimen>
      <Specimen name="NotePicker">
        <Live start={ROOT}>
          {(value, set) => <NotePicker label={t('words.root')} value={value} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="RootGrid">
        <Live start={ROOT} wide>
          {(value, set) => <RootGrid label={t('words.root')} value={value} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="PitchPicker">
        <Live start={pitchClass(0)}>
          {(value, set) => <PitchPicker label={t('words.root')} value={value} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="TimeSignatureTiles">
        <Live start={TIME} wide>
          {(value, set) => (
            <TimeSignatureTiles
              value={value}
              onChange={set}
              customize={<Button variant="ghost">{t('words.other')}</Button>}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="TimeSignatureWheels">
        <Live start={TIME} wide>
          {(value, set) => <TimeSignatureWheels value={value} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="TempoField">
        <Live start={TEMPO} wide>
          {(value, set) => (
            <TempoField
              value={value}
              units={UNITS}
              low={20}
              high={300}
              onChange={set}
              onHear={nothing}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="MarkStepper">
        <Live start={96}>
          {(mark, set) => (
            <MarkStepper mark={mark} low={20} high={300} label={t('words.tempo')} onChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="SignPicker">
        <Show>
          <SignPicker
            title={t('words.time')}
            trigger={<Button variant="outline">{t('words.time')}</Button>}
          >
            {(close) => <PickerActions changed onCancel={close} onApply={close} />}
          </SignPicker>
        </Show>
      </Specimen>
      <Specimen name="PickerGrid">
        <Live start="treble" wide>
          {(clef, set) => (
            <PickerGrid
              label={t('words.clef')}
              rows={[
                {
                  label: t('words.clef'),
                  cells: [
                    <PickerCell
                      key="treble"
                      label={t('words.treble')}
                      pressed={clef === 'treble'}
                      onClick={() => set('treble')}
                    >
                      <ClefSign clef="treble" />
                    </PickerCell>,
                    <PickerCell
                      key="bass"
                      label={t('words.bass')}
                      pressed={clef === 'bass'}
                      onClick={() => set('bass')}
                    >
                      <ClefSign clef="bass" />
                    </PickerCell>,
                  ],
                },
              ]}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="ClefSign">
        <Show>
          <ClefSign clef="treble" />
        </Show>
      </Specimen>
      <Specimen name="UnitNote">
        <Show>
          <UnitNote unit="4" className="text-3xl" />
        </Show>
      </Specimen>
    </>
  )
}
