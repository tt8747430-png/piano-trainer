import { Copy, Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, ActionSearch, InfoTip, SortMenu } from '@piano/ui'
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
      <Specimen name="ActionMenu">
        <Show>
          <ActionMenu actions={actions} />
        </Show>
        <Show title={t('words.song')}>
          <ActionMenu on="row" label={t('words.song')} actions={actions} />
        </Show>
        <Show title={t('words.add')}>
          <ActionMenu button="create" label={t('words.add')} actions={actions.slice(0, 2)} />
        </Show>
        <Show title={t('words.actions')}>
          <ActionMenu
            label={t('words.song')}
            button={<Button variant="outline">{t('words.actions')}</Button>}
            actions={actions}
          />
        </Show>
      </Specimen>
      <Specimen name="SortMenu">
        <Live start={FIRST}>
          {(sort, set) => (
            <SortMenu label={t('words.sort')} sort={sort} sorts={sorts} onSort={set} />
          )}
        </Live>
        <Live start={FIRST}>
          {(sort, set) => (
            <SortMenu look="icon" label={t('words.sort')} sort={sort} sorts={sorts} onSort={set} />
          )}
        </Live>
        <Live start={FIRST} wide>
          {(sort, set) => (
            <SortMenu count={24} label={t('words.sort')} sort={sort} sorts={sorts} onSort={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="ActionSearch">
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
      <Specimen name="InfoTip">
        <Show>
          <InfoTip name={t('words.countIn')}>{t('words.countInHelp')}</InfoTip>
        </Show>
      </Specimen>
    </>
  )
}
