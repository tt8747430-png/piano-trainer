import { Copy, Music, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, ActionSearch, Button, InfoTip, SearchWindow } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const SORTS = ['title', 'composer'] as const
type Sort = (typeof SORTS)[number]
const FIRST: Sort = 'title'
const CLOSED = { open: false, query: '' }

export function Menus() {
  const { t } = useTranslation('design')
  const nothing = () => undefined
  const actions = [
    { key: 'edit', label: t('words.edit'), icon: Pencil, onSelect: nothing },
    { key: 'copy', label: t('words.duplicate'), icon: Copy, onSelect: nothing },
    { key: 'delete', label: t('words.delete'), icon: Trash2, onSelect: nothing, destructive: true },
  ]
  const songs = [
    { id: 'song', label: t('words.song'), detail: t('words.composer'), icon: Music },
    { id: 'playlist', label: t('words.playlist'), icon: Music },
  ]
  return (
    <>
      <Specimen name="ActionMenu">
        <Show>
          <ActionMenu actions={actions} />
        </Show>
        <Show title={t('words.add')}>
          <ActionMenu button="create" label={t('words.add')} actions={actions.slice(0, 2)} />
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
      <Specimen name="ActionSearch">
        <Live start={false}>
          {(open, set) => (
            <>
              <Button tone="outline" onClick={() => set(true)}>
                {t('words.search')}
              </Button>
              <ActionSearch
                open={open}
                onOpenChange={set}
                actions={actions.map(({ key, label, icon }) => ({
                  id: key,
                  label,
                  icon,
                  run: nothing,
                }))}
              />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="SearchWindow">
        <Live start={CLOSED}>
          {(now, set) => (
            <>
              <Button tone="outline" onClick={() => set({ ...now, open: true })}>
                {t('words.search')}
              </Button>
              <SearchWindow
                open={now.open}
                onOpenChange={(open) => set({ query: '', open })}
                title={t('words.search')}
                placeholder={t('words.songs')}
                query={now.query}
                onQuery={(query) => set({ ...now, query })}
                groups={[
                  {
                    title: t('words.songs'),
                    items: songs.filter(({ label }) =>
                      label.toLocaleLowerCase().includes(now.query.toLocaleLowerCase()),
                    ),
                  },
                ]}
                onChoose={() => set(CLOSED)}
                empty={<p>{t('words.empty')}</p>}
              />
            </>
          )}
        </Live>
      </Specimen>
      <Specimen name="InfoTip">
        <Show>
          <InfoTip name={t('words.countIn')}>{t('words.countInHelp')}</InfoTip>
        </Show>
      </Specimen>
    </>
  )
}
