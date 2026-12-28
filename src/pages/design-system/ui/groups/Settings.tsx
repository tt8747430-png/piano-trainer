import {
  DeleteGroup,
  ItemActionRows,
  PropertyList,
  PropertyPickerRow,
  PropertyRow,
  Row,
  StatTile,
  SettingsButton,
} from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const TEMPO = '96'

export function Settings() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PropertyPickerRow">
        <Show wide>
          <PropertyPickerRow
            title={t('words.level')}
            value={t('words.easy')}
            empty={t('words.add')}
          >
            <p>{t('words.titleNote')}</p>
          </PropertyPickerRow>
        </Show>
      </Specimen>
      <Specimen name="ItemActionRows">
        <Live start={t('words.playlist')} wide>
          {(title, set) => (
            <ItemActionRows
              title={title}
              group={t('words.about')}
              rename={t('words.rename')}
              maxLength={80}
              onRename={written((name: string) => {
                set(name)
                return true
              }, "(name) => name !== ''")}
              onDuplicate={nothing}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="DeleteGroup">
        <Show wide>
          <DeleteGroup
            label={t('words.delete')}
            confirm={{ title: t('words.deleteTitle'), body: t('words.deleteBody') }}
            onDelete={nothing}
          />
        </Show>
      </Specimen>
      <Specimen name="SettingsButton">
        <Live start={true}>
          {(on, set) => (
            <SettingsButton label={t('words.settings')}>
              <Row as="switch" title={t('words.countIn')} checked={on} onCheckedChange={set} />
            </SettingsButton>
          )}
        </Live>
        <Live start={false}>
          {(open, set) => (
            <SettingsButton label={t('words.settings')} open={open} onClick={() => set(!open)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="PropertyList">
        <Show wide>
          <PropertyList label={t('words.about')}>
            <PropertyRow name={t('words.level')}>{t('words.easy')}</PropertyRow>
            <PropertyRow name={t('words.tempo')}>{TEMPO}</PropertyRow>
          </PropertyList>
        </Show>
      </Specimen>
      <Specimen name="StatTile">
        <Show>
          <dl>
            <StatTile figure="42" unit={t('words.minutes')} label={t('words.practice')} />
          </dl>
        </Show>
      </Specimen>
    </>
  )
}
