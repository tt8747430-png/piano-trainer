import { Plus, Copy, Music, Pencil, Search, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, Button, SearchWindow } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const SORTS = ['title', 'composer'] as const
type Sort = (typeof SORTS)[number]
const FIRST: Sort = 'title'

export function Menus() {
  const { t } = useTranslation('design')
  const nothing = () => undefined
  const actions = [
    { key: 'edit', label: t('words.edit'), icon: Pencil, onSelect: nothing },
    { key: 'copy', label: t('words.duplicate'), icon: Copy, onSelect: nothing },
    { key: 'delete', label: t('words.delete'), icon: Trash2, onSelect: nothing, destructive: true },
  ]
  const songs = [
    { id: 'song', label: t('words.song'), detail: t('words.composer'), icon: Music, run: nothing },
    { id: 'playlist', label: t('words.playlist'), icon: Music, run: nothing },
  ]
  return (
    <>
      <Specimen name="ActionMenu">
        <Show>
          <ActionMenu actions={actions} />
        </Show>
        <Show title={t('words.add')}>
          <ActionMenu
            shows="label"
            icon={Plus}
            label={t('words.add')}
            actions={actions.slice(0, 2)}
          />
        </Show>
        <Show title={t('shows.ownButton')}>
          <ActionMenu
            label={t('words.song')}
            button={<Button tone="outline">{t('words.actions')}</Button>}
            actions={actions}
          />
        </Show>
        <Live start={FIRST} title={t('words.sort')}>
          {(sort, set) => (
            <ActionMenu
              label={t('words.sort')}
              button={<Button tone="outline">{t(`sorts.${sort}`)}</Button>}
              actions={SORTS.map((value) => ({
                key: value,
                label: t(`sorts.${value}`),
                group: t('words.sort'),
                checked: value === sort,
                onSelect: () => set(value),
              }))}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="SearchWindow">
        <Live start={false}>
          {(open, set) => (
            <>
              <Button tone="outline" icon={Search} onClick={() => set(true)}>
                {t('words.search')}
              </Button>
              <SearchWindow
                open={open}
                onOpenChange={set}
                title={t('words.search')}
                placeholder={t('words.songs')}
                groups={[
                  { title: t('words.songs'), items: songs },
                  {
                    title: t('words.actions'),
                    items: actions.map(({ key, label, icon }) => ({
                      id: key,
                      label,
                      icon,
                      run: nothing,
                    })),
                  },
                ]}
                empty={() => <p>{t('words.empty')}</p>}
              />
            </>
          )}
        </Live>
      </Specimen>
    </>
  )
}
