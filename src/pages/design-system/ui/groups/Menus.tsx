import { Copy, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  ActionMenu,
  ActionSearch,
  CountSort,
  InfoTip,
  MoreMenu,
  NewMenu,
  PanelPopover,
  SortMenu,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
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
  const sorts = SORTS.map((value) => ({ value, label: t(`sorts.${value}`) }))
  return (
    <>
      <Specimen name="ActionMenu" about={t('about.ActionMenu')}>
        <Show>
          <ActionMenu label={t('words.song')} trigger={t('words.actions')} actions={actions} />
        </Show>
      </Specimen>
      <Specimen name="MoreMenu" about={t('about.MoreMenu')}>
        <Show>
          <MoreMenu actions={actions} />
        </Show>
      </Specimen>
      <Specimen name="NewMenu" about={t('about.NewMenu')}>
        <Show>
          <NewMenu label={t('words.add')} actions={actions.slice(0, 2)} />
        </Show>
      </Specimen>
      <Specimen name="SortMenu" about={t('about.SortMenu')}>
        <Live start={FIRST}>
          {(sort, set) => (
            <SortMenu label={t('words.sort')} sort={sort} sorts={sorts} onSort={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="CountSort" about={t('about.CountSort')}>
        <Live start={FIRST} wide>
          {(sort, set) => (
            <CountSort count={24} label={t('words.sort')} sort={sort} sorts={sorts} onSort={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="ActionSearch" about={t('about.ActionSearch')}>
        <Live start={false}>
          {(open, set) => (
            <>
              <Button variant="outline" onClick={() => set(true)}>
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
      <Specimen name="PanelPopover" about={t('about.PanelPopover')}>
        <Live start={false}>
          {(open, set) => (
            <PanelPopover
              title={t('words.settings')}
              open={open}
              onOpenChange={set}
              className="w-72"
              trigger={<Button variant="outline">{t('words.settings')}</Button>}
            >
              <p className="p-4">{t('words.titleNote')}</p>
            </PanelPopover>
          )}
        </Live>
      </Specimen>
      <Specimen name="InfoTip" about={t('about.InfoTip')}>
        <Show>
          <InfoTip name={t('words.countIn')}>{t('words.countInHelp')}</InfoTip>
        </Show>
      </Specimen>
    </>
  )
}
