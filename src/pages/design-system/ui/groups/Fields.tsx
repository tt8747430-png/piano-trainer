import { useTranslation } from 'react-i18next'
import {
  InlineText,
  SearchField,
  AddNameForm,
  LocalizedTextArea,
  ShareRightsCheckbox,
  Group,
  Row,
  TextField,
  LabelledControl,
  Stepper,
} from '@piano/ui'
import { Switch } from '@piano/ui/primitives/switch'
import { Live, Specimen } from '../Specimen'

const NONE: readonly string[] = []

export function Fields() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="TextField">
        <Live start={t('words.playlist')}>
          {(value, set) => (
            <TextField
              label={t('words.title')}
              note={t('words.titleNote')}
              value={value}
              onChange={set}
            />
          )}
        </Live>
        <Live start={t('words.playlist')} title={t('shows.aName')}>
          {(value, set) => (
            <TextField holds="name" label={t('words.title')} value={value} onChange={set} />
          )}
        </Live>
        <Live start="Cmaj7" title={t('shows.chordSymbol')}>
          {(value, set) => (
            <TextField
              holds="symbols"
              label={t('words.chord')}
              value={value}
              error={value.length > 12 ? t('words.tooLong') : undefined}
              onChange={set}
            />
          )}
        </Live>
        <Live start="" title={t('shows.withError')}>
          {(value, set) => (
            <TextField
              label={t('words.title')}
              value={value}
              error={value === '' ? t('words.titleError') : undefined}
              onChange={set}
            />
          )}
        </Live>
        <Live start="nocturne" title={t('shows.password')}>
          {(value, set) => (
            <TextField label={t('words.password')} type="password" value={value} onChange={set} />
          )}
        </Live>
        <Live start={t('words.titleNote')} title={t('shows.severalLines')}>
          {(value, set) => (
            <TextField label={t('words.notes')} rows={4} value={value} onChange={set} />
          )}
        </Live>
        <Live start={'[A]\nAm | E7 | Am | E7 | C | G | Am E7 | Am'} title={t('shows.chordChart')}>
          {(value, set) => (
            <TextField
              holds="chart"
              label={t('words.chords')}
              rows={4}
              value={value}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="SearchField">
        <Live start="" wide>
          {(value, set) => <SearchField label={t('words.search')} value={value} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="InlineText">
        <Live start={t('words.playlist')}>
          {(value, set) => <InlineText label={t('words.title')} value={value} onCommit={set} />}
        </Live>
      </Specimen>
      <Specimen name="LabelledControl">
        <Live start={true} wide>
          {(on, set) => (
            <LabelledControl label={t('words.countIn')} info={t('words.countInHelp')}>
              <Switch aria-label={t('words.countIn')} checked={on} onCheckedChange={set} />
            </LabelledControl>
          )}
        </Live>
        <Live start={4} wide title={t('shows.labelBeside')}>
          {(bars, set) => (
            <Group>
              <LabelledControl label={t('words.bars')} layout="beside">
                <Stepper label={t('words.bars')} value={bars} min={1} max={16} onChange={set} />
              </LabelledControl>
            </Group>
          )}
        </Live>
      </Specimen>
      <Specimen name="LocalizedTextArea">
        <Live start={{ en: t('words.song'), ru: t('words.song') }} wide>
          {(value, set) => (
            <LocalizedTextArea
              label={t('words.title')}
              value={value}
              locale="en"
              placeholder={t('words.title')}
              size="title"
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="AddNameForm">
        <Live start={NONE} wide>
          {(names, set) => (
            <div className="flex flex-col gap-2">
              {names.length > 0 ? (
                <Group>
                  {names.map((name) => (
                    <Row key={name} as="static" title={name} />
                  ))}
                </Group>
              ) : null}
              <AddNameForm label={t('words.newPlaylist')} onAdd={(name) => set([...names, name])} />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="ShareRightsCheckbox">
        <Live start={false} wide>
          {(checked, set) => (
            <ShareRightsCheckbox
              checked={checked}
              onChange={set}
              terms={<a href="#ShareRightsCheckbox" />}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
