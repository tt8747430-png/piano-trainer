import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Music4, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BackButton, Button } from '@piano/ui'
import { PatternTile } from '@/widgets/score-view'
import { PracticeLibrary, useArrangeMode, useLibraryNew } from '@/widgets/collection'
import { useAccompanimentLibrary, type LibraryItem } from '@/features/manage-items'

export function AccompanimentPage() {
  const { t } = useTranslation('practice')
  const view = useSearch({ from: '/shell/practice/accompaniment' })
  const { groups, items: rows, patterns, personal } = useAccompanimentLibrary()
  const items = rows.map((item): LibraryItem => {
    const pattern = patterns.get(item.id)
    return pattern
      ? { ...item, picture: { kind: 'drawn', node: <PatternTile pattern={pattern} /> } }
      : item
  })
  const { editing, edit } = useArrangeMode()
  const navigate = useNavigate()
  const creating = useLibraryNew('accompaniment', [
    {
      key: 'pattern',
      label: t('patterns.new'),
      icon: Music4,
      onSelect: () => void navigate({ to: '/practice/accompaniment/patterns/new' }),
    },
  ])
  return (
    <div className="flex flex-col gap-4 pb-4">
      <PracticeLibrary
        header={{
          titleStyle: 'large',
          title: t('pages.accompaniment'),
          back: <BackButton />,
          edit,
          more: creating.menu,
        }}
        kind="accompaniment"
        view={view}
        items={items}
        groups={groups}
        groupWord="book"
        levels
        columns={{
          name: t('library.table.pattern'),
          second: t('library.table.hands'),
          shares: [2, 3.4, 0.8],
        }}
        {...(personal
          ? {
              personal: {
                empty: (
                  <Button
                    tone="outline"
                    render={<Link to="/practice/accompaniment/patterns/new" />}
                    icon={Plus}
                  >
                    {t('patterns.new')}
                  </Button>
                ),
              },
            }
          : {})}
        screen={t('pages.accompaniment')}
        editing={editing}
      />
      {editing ? null : creating.sheet}
    </div>
  )
}
