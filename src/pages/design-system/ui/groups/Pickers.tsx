import { note, type Key, type SpelledNote } from '@piano/music'
import { Group } from '@piano/ui'
import { MusicPicker, TempoForm, type TempoValue, type WrittenTime } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const C_MAJOR: Key = { tonic: note('C'), minor: false }
const KEYS: readonly Key[] = [C_MAJOR, { tonic: note('G'), minor: false }]
const ROOT: SpelledNote = note('C')
const TEMPO: TempoValue = { mark: 96, unit: '4', text: null }
const TIME: WrittenTime = { meter: '4/4', symbol: false, hidden: false }
const UNITS = ['4', '8', '4.', '2'] as const

export function Pickers() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="MusicPicker">
        <Live start={ROOT} title={t('shows.picksNote')}>
          {(value, set) => (
            <MusicPicker picks="note" label={t('words.root')} value={value} onChange={set} />
          )}
        </Live>
        <Live start={C_MAJOR} title={t('shows.picksKey')}>
          {(value, set) => <MusicPicker picks="key" value={value} onChange={set} />}
        </Live>
        <Live start={TIME} title={t('shows.picksTime')}>
          {(value, set) => <MusicPicker picks="time" value={value} onChange={set} />}
        </Live>
        <Live start={KEYS} title={t('shows.picksKeys')}>
          {(value, set) => (
            <Group>
              <MusicPicker
                picks="keys"
                look="row"
                label={t('words.keys')}
                value={value}
                onChange={set}
              />
            </Group>
          )}
        </Live>
        <Live start={C_MAJOR} wide title={t('shows.openAtOnce')}>
          {(value, set) => <MusicPicker picks="key" look="open" value={value} onChange={set} />}
        </Live>
        <Show title={t('shows.usualNames')}>
          <MusicPicker
            picks="note"
            label={t('words.root')}
            value={ROOT}
            spellings="usual"
            look="bare"
            onChange={nothing}
          />
        </Show>
        <Show title={t('shows.inTitle')}>
          <MusicPicker
            picks="note"
            label={t('words.root')}
            value={ROOT}
            naming="chord"
            look="title"
            onChange={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="TempoForm">
        <Live start={TEMPO} wide>
          {(value, set) => (
            <TempoForm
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
    </>
  )
}
