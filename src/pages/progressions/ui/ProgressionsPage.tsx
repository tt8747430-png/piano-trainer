import { useNavigate, useSearch } from '@tanstack/react-router'
import { Library, Plus } from 'lucide-react'
import { PAGE_TILES } from '@piano/ui/music'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProgressionMaking } from '@/entities/progression-library'
import { editsContent, useAccount } from '@/shared/lib/account'
import { C_MAJOR, keyParam } from '@piano/music'
import { askName, type MenuAction, Button } from '@piano/ui'
import { useCreateProgression } from '@/features/edit-score'
import { PracticeLibrary, useArrangeMode, NewInLibrary } from '@/widgets/collection'
import { SaveProgressionSheet } from '@/widgets/progression'
import { useProgressionLibrary } from '../model/use-progression-library'

const NEW_LINE = { name: '', line: 'I-V-vi-IV', example: true, key: keyParam(C_MAJOR) } as const

export function ProgressionsPage() {
  const { t } = useTranslation(['practice', 'music'])
  const view = useSearch({ from: '/shell/practice/progressions' })
  const { account } = useAccount()
  const navigate = useNavigate()
  const { groups, items } = useProgressionLibrary(view.mode)
  const { editing, edit } = useArrangeMode()
  const [keeping, setKeeping] = useState(false)
  const create = useCreateProgression()
  const editor = editsContent(account)
  const making = useProgressionMaking()
  const newPersonal = () => setKeeping(true)
  const newForAll = () =>
    askName({
      title: t('progressions.edit.new'),
      label: t('progressions.edit.name'),
      action: t('progressions.edit.create'),
      save: async (name) => {
        const made = await create(name)
        if (!made.ok) return t('progressions.edit.createFailed')
        void navigate({
          to: '/practice/progressions/$progressionId/edit',
          params: { progressionId: made.value },
        })
        return null
      },
    })
  const creates: MenuAction[] = [
    {
      key: 'personal',
      label: t('progressions.personal.new'),
      icon: PAGE_TILES.progressions.icon,
      hidden: !making,
      onSelect: newPersonal,
    },
    {
      key: 'library',
      label: t('progressions.edit.new'),
      icon: Library,
      hidden: !editor,
      onSelect: newForAll,
    },
  ]
  return (
    <div className="flex flex-col gap-4 pb-4">
      <PracticeLibrary
        header={{
          titleStyle: 'large',
          title: t('pages.progressions'),
          back: true,
          edit,
          more: <NewInLibrary kind="progressions" actions={creates} />,
        }}
        kind="progressions"
        view={view}
        items={items}
        groups={groups}
        groupWord="style"
        levels={false}
        columns={{
          name: t('library.table.name'),
          second: t('library.table.numerals'),
          third: t('progressions.mode.label'),
          shares: [2, 3, 0.6],
        }}
        personal={{
          empty: (
            <Button tone="outline" onClick={newPersonal} icon={Plus}>
              {t('progressions.personal.new')}
            </Button>
          ),
        }}
        screen={t('pages.progressions')}
        editing={editing}
      />
      {keeping ? (
        <SaveProgressionSheet
          open
          onOpenChange={setKeeping}
          start={NEW_LINE}
          onKept={(progressionId, key) =>
            void navigate({
              to: '/practice/progressions/$progressionId',
              params: { progressionId },
              search: { key },
            })
          }
        />
      ) : null}
    </div>
  )
}
