import { ScreenHeader, SearchBox, Button } from '@piano/ui'
import { Plus, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { stateOf, written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined

export function Pages() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="ScreenHeader">
        <Show wide>
          <ScreenHeader
            title={t('words.playlist')}
            back={{ onClick: nothing }}
            tools={<Button label={t('words.search')} icon={Search} tone="ghost" />}
          />
        </Show>
        <Show wide title={t('shows.largeTitle')}>
          <ScreenHeader
            titleStyle="large"
            title={t('words.songs')}
            count="24"
            tools={<Button label={t('words.add')} icon={Plus} tone="ghost" />}
          />
        </Show>
        <Live start="" wide title={t('shows.withSearch')}>
          {(text, set) => (
            <ScreenHeader
              title={t('words.songs')}
              search={<SearchBox label={t('words.search')} value={text} onChange={set} />}
            />
          )}
        </Live>
        <Live start={false} wide title={t('shows.editAndDone')}>
          {(editing, set) => (
            <ScreenHeader
              title={t('words.lesson')}
              edit={written(
                { editing, onEdit: () => set(true), onDone: () => set(false) },
                `{
  editing,
  onEdit: () => setEditing(true),
  onDone: () => setEditing(false),
}`,
                stateOf('editing', editing).line,
              )}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
