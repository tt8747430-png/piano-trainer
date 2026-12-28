import { DeleteGroup, ItemActionRows } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined

export function Settings() {
  const { t } = useTranslation('design')
  return (
    <>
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
    </>
  )
}
