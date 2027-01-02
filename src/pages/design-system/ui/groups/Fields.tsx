import { useTranslation } from 'react-i18next'
import { SearchBox, Button, Field, KeptField, NumberInput, RenameField } from '@piano/ui'
import { Switch } from '@piano/ui/primitives/switch'
import { Live, Specimen } from '../Specimen'
import { exampleFilter } from './example-filter'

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
        <Live start="" title={t('shows.required')}>
          {(value, set) => <Field required label={t('words.title')} value={value} onChange={set} />}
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
      <Specimen name="KeptField">
        <Live start={t('words.playlist')}>
          {(value, set) => (
            <KeptField
              required
              label={t('words.title')}
              value={value}
              maxLength={60}
              onKeep={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="RenameField">
        <Live start={{ name: t('words.playlist'), renaming: false }} wide>
          {(value, set) => (
            <>
              {value.renaming ? (
                <RenameField
                  label={t('words.title')}
                  name={value.name}
                  onDone={(name) => set({ name: name ?? value.name, renaming: false })}
                />
              ) : (
                <Button onClick={() => set({ ...value, renaming: true })}>{value.name}</Button>
              )}
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="SearchBox">
        <Live start="" wide>
          {(value, set) => <SearchBox label={t('words.search')} value={value} onChange={set} />}
        </Live>
        <Live start={{ text: '', level: 'any' }} wide title={t('shows.withFilter')}>
          {(now, set) => (
            <SearchBox
              label={t('words.search')}
              value={now.text}
              onChange={(text) => set({ ...now, text })}
              filter={exampleFilter({
                id: 'level',
                title: t('words.level'),
                value: now.level,
                any: 'any',
                options: [
                  { value: 'any', label: t('words.anyLevel') },
                  { value: 'easy', label: t('words.easy') },
                  { value: 'hard', label: t('words.hard') },
                ],
                onChange: (level) => set({ ...now, level }),
              })}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
