import { useTranslation } from 'react-i18next'
import {
  FormField,
  InlineText,
  Labelled,
  NameField,
  SearchField,
  SettingField,
  TypedField,
} from '@piano/ui'
import { Input } from '@piano/ui/primitives/input'
import { Textarea } from '@piano/ui/primitives/textarea'
import { Live, Show, Specimen } from '../Specimen'

export function Fields() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Input" about={t('about.Input')}>
        <Show>
          <Input aria-label={t('words.title')} placeholder={t('words.title')} />
        </Show>
      </Specimen>
      <Specimen name="Textarea" about={t('about.Textarea')}>
        <Show>
          <Textarea aria-label={t('words.notes')} placeholder={t('words.notes')} />
        </Show>
      </Specimen>
      <Specimen name="FormField" about={t('about.FormField')}>
        <Show>
          <FormField label={t('words.title')} note={t('words.titleNote')} />
        </Show>
        <Show>
          <FormField label={t('words.title')} error={t('words.titleError')} />
        </Show>
      </Specimen>
      <Specimen name="SearchField" about={t('about.SearchField')}>
        <Live start="" wide>
          {(value, set) => <SearchField label={t('words.search')} value={value} onChange={set} />}
        </Live>
      </Specimen>
      <Specimen name="InlineText" about={t('about.InlineText')}>
        <Live start={t('words.playlist')}>
          {(value, set) => <InlineText label={t('words.title')} value={value} onCommit={set} />}
        </Live>
      </Specimen>
      <Specimen name="NameField" about={t('about.NameField')}>
        <Show>
          <NameField label={t('words.title')} defaultValue={t('words.playlist')} />
        </Show>
      </Specimen>
      <Specimen name="TypedField" about={t('about.TypedField')}>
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
      <Specimen name="Labelled" about={t('about.Labelled')}>
        <Show wide>
          <Labelled label={t('words.title')}>
            <Input aria-label={t('words.title')} />
          </Labelled>
        </Show>
      </Specimen>
      <Specimen name="SettingField" about={t('about.SettingField')}>
        <Show wide>
          <SettingField label={t('words.title')} description={t('words.titleNote')}>
            <Input aria-label={t('words.title')} />
          </SettingField>
        </Show>
      </Specimen>
    </>
  )
}
