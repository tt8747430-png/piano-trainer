import { useNavigate, useSearch } from '@tanstack/react-router'
import { Library, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useProgressionMaking } from '@/entities/progression-library'
import { editsContent, useAccount } from '@/shared/lib/account'
import { C_MAJOR, keyParam } from '@/shared/lib/music'
import { BackButton } from '@/shared/ui'
import { type MenuAction } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { NewProgressionSheet } from '@/widgets/document'
import { PracticeLibrary, useArrangeMode, useLibraryNew } from '@/widgets/collection'
import { KeepProgressionSheet } from '@/widgets/explorer'
import { useProgressionLibrary } from '../model/use-progression-library'

const NEW_LINE = { name: '', line: 'I-V-vi-IV', key: keyParam(C_MAJOR) }

type Open = 'none' | 'personal' | 'library'

export function ProgressionsPage() {
  const { t } = useTranslation(['practice', 'music'])
  const view = useSearch({ from: '/shell/practice/progressions' })
  const { account } = useAccount()
  const navigate = useNavigate()
  const { groups, items } = useProgressionLibrary(view.mode)
  const { editing, edit } = useArrangeMode()
  const [open, setOpen] = useState<Open>('none')
  const editor = editsContent(account)
  const making = useProgressionMaking()
  const newPersonal = () => setOpen('personal')
  const creates: MenuAction[] = [
    {
      key: 'personal',
      label: t('progressions.personal.new'),
      icon: Plus,
      hidden: !making,
      onSelect: newPersonal,
    },
    {
      key: 'library',
      label: t('progressions.edit.new'),
      icon: Library,
      hidden: !editor,
      onSelect: () => setOpen('library'),
    },
  ]
  const creating = useLibraryNew('progressions', creates)
  return (
    <div className="flex flex-col gap-4 pb-4">
      <PracticeLibrary
        header={{
          large: true,
          title: t('pages.progressions'),
          back: <BackButton />,
          edit,
          more: creating.menu,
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
            <Button variant="soft" onClick={newPersonal}>
              <Plus data-icon="inline-start" aria-hidden />
              {t('progressions.personal.new')}
            </Button>
          ),
        }}
        screen={t('pages.progressions')}
        editing={editing}
      />
      {editing ? null : creating.sheet}
      {open === 'personal' ? (
        <KeepProgressionSheet
          open
          onOpenChange={(next) => setOpen(next ? 'personal' : 'none')}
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
      {editor ? (
        <NewProgressionSheet
          open={open === 'library'}
          onOpenChange={(next) => setOpen(next ? 'library' : 'none')}
        />
      ) : null}
    </div>
  )
}
