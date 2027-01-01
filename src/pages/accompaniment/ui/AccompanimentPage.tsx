import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { PAGE_TILES } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { Button } from '@piano/ui'
import { PatternTile } from '@/widgets/score-view'
import { PracticeLibrary, useArrangeMode, NewInLibrary } from '@/widgets/collection'
import { useAccompanimentLibrary, type LibraryItem } from '@/features/manage-items'
import { patternSample } from '@/features/playback'
import { usePatternsRepository } from '@/entities/pattern'
import { usePlayback } from '@/shared/lib/services'

export function AccompanimentPage() {
  const { t } = useTranslation('practice')
  const view = useSearch({ from: '/shell/practice/accompaniment' })
  const { groups, items: rows, patterns, personal } = useAccompanimentLibrary()
  const repository = usePatternsRepository()
  const { playing, toggle } = usePlayback<string>()
  const items = rows.map((item): LibraryItem => {
    const pattern = patterns.get(item.id)
    return pattern
      ? {
          ...item,
          picture: { kind: 'drawn', node: <PatternTile pattern={pattern} /> },
          sample: {
            playing: playing === item.id,
            toggle: () => toggle(item.id, () => patternSample(pattern, repository).sounds),
          },
        }
      : item
  })
  const { editing, edit } = useArrangeMode()
  const navigate = useNavigate()
  const creates = [
    {
      key: 'pattern',
      label: t('patterns.new'),
      icon: PAGE_TILES.patterns.icon,
      onSelect: () => void navigate({ to: '/practice/accompaniment/patterns/new' }),
    },
  ]
  return (
    <div className="flex flex-col gap-4 pb-4">
      <PracticeLibrary
        header={{
          titleStyle: 'large',
          title: t('pages.accompaniment'),
          back: true,
          edit,
          more: <NewInLibrary kind="accompaniment" actions={creates} />,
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
    </div>
  )
}
