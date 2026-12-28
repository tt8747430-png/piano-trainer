import { useTranslation } from 'react-i18next'
import { SearchBox, Field, NumberInput, filterOf } from '@piano/ui'
import { Switch } from '@piano/ui/primitives/switch'
import { written } from '../../model/code-of'
import { Live, Specimen } from '../Specimen'

const nothing = () => undefined
const FILTER_CODE =
  "filterOf({ id: 'level', title: 'Level', value: level, any: 'any', options: levels, onChange: setLevel })"

export function Fields() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Field">
        <Live start={t('words.playlist')}>
          {(value, set) => (
            <Field
              label={t('words.title')}
              note={t('words.titleNote')}
              value={value}
              onChange={set}
            />
          )}
        </Live>
        <Live start={t('words.playlist')} title={t('shows.aName')}>
          {(value, set) => (
            <Field holds="name" label={t('words.title')} value={value} onChange={set} />
          )}
        </Live>
        <Live start="Cmaj7" title={t('shows.chordSymbol')}>
          {(value, set) => (
            <Field
              holds="symbols"
              label={t('words.chordLabel')}
              value={value}
              error={value.length > 12 ? t('words.tooLong') : undefined}
              onChange={set}
            />
          )}
        </Live>
        <Live start="" title={t('shows.withError')}>
          {(value, set) => (
            <Field
              label={t('words.title')}
              value={value}
              error={value === '' ? t('words.titleError') : undefined}
              onChange={set}
            />
          )}
        </Live>
        <Live start="nocturne" title={t('shows.password')}>
          {(value, set) => (
            <Field label={t('words.password')} type="password" value={value} onChange={set} />
          )}
        </Live>
        <Live start={t('words.titleNote')} title={t('shows.severalLines')}>
          {(value, set) => <Field label={t('words.notes')} rows={4} value={value} onChange={set} />}
        </Live>
        <Live start={'[A]\nAm | E7 | Am | E7 | C | G | Am E7 | Am'} title={t('shows.chordChart')}>
          {(value, set) => (
            <Field holds="chart" label={t('words.chords')} rows={4} value={value} onChange={set} />
          )}
        </Live>
        <Live start={t('words.song')} title={t('shows.inAPage')} wide>
          {(value, set) => (
            <Field bare="title" label={t('words.title')} value={value} onChange={set} />
          )}
        </Live>
        <Live start={true} wide title={t('shows.aroundSwitch')}>
          {(on, set) => (
            <Field label={t('words.countIn')} info={t('words.countInHelp')}>
              <Switch aria-label={t('words.countIn')} checked={on} onCheckedChange={set} />
            </Field>
          )}
        </Live>
      </Specimen>
      <Specimen name="NumberInput">
        <Live start={15}>
          {(value, set) => (
            <NumberInput
              label={t('words.margin')}
              unit={t('words.mm')}
              value={value}
              min={0}
              max={50}
              step={0.5}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="SearchBox">
        <Live start="" wide>
          {(value, set) => <SearchBox label={t('words.search')} value={value} onChange={set} />}
        </Live>
        <Live start="any" wide title={t('shows.withFilter')}>
          {(level, set) => (
            <SearchBox
              label={t('words.search')}
              value=""
              onChange={nothing}
              filter={written(
                filterOf({
                  id: 'level',
                  title: t('words.level'),
                  value: level,
                  any: 'any',
                  options: [
                    { value: 'any', label: t('words.anyLevel') },
                    { value: 'easy', label: t('words.easy') },
                    { value: 'hard', label: t('words.hard') },
                  ],
                  onChange: set,
                }),
                FILTER_CODE,
                filterOf,
              )}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
