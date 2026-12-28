import { useTranslation } from 'react-i18next'
import {
  InlineText,
  SearchField,
  AddNameForm,
  LocalizedTextArea,
  LinkField,
  ShareRightsCheckbox,
  Group,
  Row,
  TextField,
  LabelledControl,
  Stepper,
} from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'
import { Textarea } from '@piano/ui/primitives/textarea'
import { Live, Show, Specimen } from '../Specimen'

const ADDRESS = 'https://piano-trainer.example/songs/public/fur-elise'
const nothing = () => undefined

const NONE: readonly string[] = []

export function Fields() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Input">
        <Show>
          <Input aria-label={t('words.title')} placeholder={t('words.title')} />
        </Show>
      </Specimen>
      <Specimen name="Textarea">
        <Show>
          <Textarea aria-label={t('words.notes')} placeholder={t('words.notes')} />
        </Show>
      </Specimen>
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
        <Live start={t('words.playlist')}>
          {(value, set) => (
            <TextField holds="name" label={t('words.title')} value={value} onChange={set} />
          )}
        </Live>
        <Live start="Cmaj7">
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
        <Live start="">
          {(value, set) => (
            <TextField
              label={t('words.title')}
              value={value}
              error={value === '' ? t('words.titleError') : undefined}
              onChange={set}
            />
          )}
        </Live>
        <Live start="nocturne">
          {(value, set) => (
            <TextField label={t('words.password')} type="password" value={value} onChange={set} />
          )}
        </Live>
        <Live start={t('words.titleNote')}>
          {(value, set) => (
            <TextField label={t('words.notes')} rows={4} value={value} onChange={set} />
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
        <Show wide>
          <LabelledControl label={t('words.title')} info={t('words.titleNote')}>
            <Input aria-label={t('words.title')} />
          </LabelledControl>
        </Show>
        <Live start={4} wide>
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
      <Specimen name="LinkField">
        <Show wide>
          <LinkField url={ADDRESS} onCopy={nothing} />
        </Show>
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
