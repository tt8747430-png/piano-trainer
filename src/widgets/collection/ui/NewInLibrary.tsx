import { Plus, FolderPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type MenuAction, ActionMenu } from '@piano/ui'
import { useNamePlaces, type LibraryKind } from '@/features/manage-items'

export function NewInLibrary({
  kind,
  actions = [],
}: {
  kind: LibraryKind
  actions?: readonly MenuAction[]
}) {
  const { t } = useTranslation('practice')
  const { newFolder } = useNamePlaces(kind)
  return (
    <ActionMenu
      label={t('library.new')}
      icon={Plus}
      tone="primary"
      actions={[
        ...actions,
        {
          key: 'folder',
          label: t('library.edit.newFolder'),
          icon: FolderPlus,
          onSelect: newFolder,
        },
      ]}
    />
  )
}
