import { useTranslation } from 'react-i18next'
import {
  FormField,
  InlineText,
  Labelled,
  NameField,
  SearchField,
  SettingField,
  TypedField,
  AddField,
  DocText,
  CopyLinkField,
  RightsCheck,
} from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'
import { Textarea } from '@piano/ui/primitives/textarea'
import { Live, Show, Specimen } from '../Specimen'

const ADDRESS = 'https://piano-trainer.example/songs/public/fur-elise'
const nothing = () => undefined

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
      <Specimen name="FormField">
        <Show>
          <FormField label={t('words.title')} note={t('words.titleNote')} />
        </Show>
        <Show>
          <FormField label={t('words.title')} error={t('words.titleError')} />
        </Show>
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
      <Specimen name="NameField">
        <Show>
          <NameField label={t('words.title')} defaultValue={t('words.playlist')} />
        </Show>
      </Specimen>
      <Specimen name="TypedField">
        <Live start="">
          {(value, set) => (
            <TypedField
              label={t('words.title')}
              value={value}
              error={value ? '' : t('words.titleError')}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="Labelled">
        <Show wide>
          <Labelled label={t('words.title')}>
            <Input aria-label={t('words.title')} />
          </Labelled>
        </Show>
      </Specimen>
      <Specimen name="SettingField">
        <Show wide>
          <SettingField label={t('words.title')} description={t('words.titleNote')}>
            <Input aria-label={t('words.title')} />
          </SettingField>
        </Show>
      </Specimen>
      <Specimen name="DocText">
        <Live start={{ en: t('words.song'), ru: t('words.song') }} wide>
          {(value, set) => (
            <DocText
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
      <Specimen name="AddField">
        <Show wide>
          <AddField label={t('words.newPlaylist')} onAdd={() => undefined} />
        </Show>
      </Specimen>
      <Specimen name="CopyLinkField">
        <Show wide>
          <CopyLinkField url={ADDRESS} onCopy={nothing} />
        </Show>
      </Specimen>
      <Specimen name="RightsCheck">
        <Live start={false} wide>
          {(checked, set) => (
            <RightsCheck checked={checked} onChange={set} terms={<a href="#RightsCheck" />} />
          )}
        </Live>
      </Specimen>
    </>
  )
}
