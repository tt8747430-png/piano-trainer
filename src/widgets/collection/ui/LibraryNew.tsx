import { FolderPlus } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { NewDial, NewMenu, type MenuAction } from '@/shared/ui'
import { type LibraryKind } from '@/features/manage-items'
import { NameSheet } from './ArrangeSheets'

export function useLibraryNew(
  kind: LibraryKind,
  creates: readonly MenuAction[],
): { readonly menu: ReactNode; readonly dial: ReactNode } {
  const { t } = useTranslation('practice')
  const [folder, setFolder] = useState(false)
  const actions: MenuAction[] = [
    ...creates,
    {
      key: 'folder',
      label: t('library.edit.newFolder'),
      icon: FolderPlus,
      onSelect: () => setFolder(true),
    },
  ]
  return {
    menu: <NewMenu label={t('library.new')} actions={actions} />,
    dial: (
      <>
        <NewDial label={t('library.new')} actions={actions} />
        {folder ? (
          <NameSheet sheet={{ kind: 'newFolder' }} onClose={() => setFolder(false)} kind={kind} />
        ) : null}
      </>
    ),
  }
}
