import { C_MAJOR, note, type Key, type SpelledNote } from '@piano/music'
import { Group } from '@piano/ui'
import { MusicPicker, TempoPicker, type TempoValue, type WrittenTime } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { Live, Specimen } from '../Specimen'

const nothing = () => undefined
const KEYS: readonly Key[] = [C_MAJOR, { tonic: note('G'), minor: false }]
const ROOT: SpelledNote = note('C')
const TEMPO: TempoValue = { mark: 96 }
const WRITTEN_TEMPO: Required<TempoValue> = { mark: 96, unit: '4', text: 'Andante', upTo: null }
const TIME: WrittenTime = { meter: '4/4', symbol: false, hidden: false }
const BEATS = (['4', '8', '4.', '2'] as const).map((unit) => ({ unit, low: 20, high: 300 }))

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
        <Live start={ROOT} title={t('shows.usualNames')}>
          {(value, set) => (
            <MusicPicker
              picks="note"
              label={t('words.root')}
              value={value}
              spellings="usual"
              look="bare"
              onChange={set}
            />
          )}
        </Live>
        <Live start={ROOT} title={t('shows.inTitle')}>
          {(value, set) => (
            <MusicPicker
              picks="note"
              label={t('words.root')}
              value={value}
              naming="chord"
              look="title"
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="TempoPicker">
        <Live start={TEMPO}>
          {(value, set) => <TempoPicker value={value} low={20} high={300} onChange={set} />}
        </Live>
        <Live start={WRITTEN_TEMPO} title={t('shows.writtenTempo')}>
          {(value, set) => (
            <TempoPicker
              value={value}
              beats={BEATS}
              low={20}
              high={300}
              onChange={set}
              onHear={nothing}
            />
          )}
        </Live>
        <Live start={TEMPO} wide title={t('shows.onItsPage')}>
          {(value, set) => (
            <TempoPicker size="large" value={value} low={20} high={300} onChange={set} />
          )}
        </Live>
      </Specimen>
    </>
  )
}
