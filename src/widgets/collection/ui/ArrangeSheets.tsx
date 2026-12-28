import { Check, Folder, FolderPlus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useCollections } from '@/entities/library'
import {
  ARRANGED_NAME_MAX,
  renameItem,
  renamePlace,
  shelve,
  usePracticeLibraryStoreApi,
  type ArrangedPlace,
} from '@/entities/practice-library'
import { useMoveItem, type ArrangeSheet, type LibraryKind } from '@/features/manage-items'
import { Group, Row, say, Sheet, SheetContent, NameDialog } from '@piano/ui'

export function NameSheet({
  sheet,
  onClose,
  kind,
}: {
  sheet: Extract<ArrangeSheet, { kind: 'renameItem' | 'renamePlace' | 'newFolder' }>
  onClose: () => void
  kind: LibraryKind
}) {
  const { t } = useTranslation('practice')
  const store = usePracticeLibraryStoreApi()
  const collections = useCollections(kind)
  const [name, setName] = useState(sheet.kind === 'newFolder' ? '' : sheet.name)
  const save = () => {
    if (sheet.kind === 'newFolder') {
      if (collections.making?.create({ name })) say(t('library.edit.made', { name: name.trim() }))
    } else if (sheet.kind === 'renameItem')
      shelve(store, kind, (each) => renameItem(each, sheet.id, name))
    else {
      const editing = collections.editing(sheet.id)
      if (editing) editing.rename(sheet.id, name)
      else shelve(store, kind, (each) => renamePlace(each, sheet.id, name))
    }
    onClose()
  }
  return (
    <NameDialog
      open
      onOpenChange={(open) => (open ? null : onClose())}
      title={t(sheet.kind === 'newFolder' ? 'library.edit.newFolder' : 'library.edit.renameTitle')}
      nameLabel={t('library.edit.name')}
      name={name}
      onName={setName}
      maxLength={ARRANGED_NAME_MAX}
      submitLabel={t(sheet.kind === 'newFolder' ? 'library.edit.create' : 'library.edit.save')}
      icon={sheet.kind === 'newFolder' ? <FolderPlus aria-hidden /> : undefined}
      onSubmit={save}
    />
  )
}

function MoveSheet({
  sheet,
  places,
  current,
  onClose,
  kind,
}: {
  sheet: Extract<ArrangeSheet, { kind: 'move' }>
  places: readonly ArrangedPlace[]
  current: string
  onClose: () => void
  kind: LibraryKind
}) {
  const { t } = useTranslation('practice')
  const move = useMoveItem(kind)
  return (
    <Sheet laptop="popover" open onOpenChange={(open) => (open ? null : onClose())}>
      <SheetContent title={t('library.edit.moveTitle', { name: sheet.name })}>
        <Group list label={t('library.edit.places')}>
          {places.map((place) => (
            <li key={place.id}>
              <Row
                icon={Folder}
                title={place.name}
                value={place.id === sheet.home ? t('library.edit.originalPlace') : undefined}
                current={place.id === current}
                trailing={
                  place.id === current ? (
                    <Check aria-hidden className="size-5 shrink-0 text-primary" />
                  ) : null
                }
                onClick={() => {
                  onClose()
                  if (place.id !== current) move(sheet, place)
                }}
              />
            </li>
          ))}
        </Group>
      </SheetContent>
    </Sheet>
  )
}

export function ArrangeSheets({
  sheet,
  onClose,
  kind,
  places,
  placeOf,
}: {
  sheet: ArrangeSheet | null
  onClose: () => void
  kind: LibraryKind
  places: readonly ArrangedPlace[]
  placeOf: (id: string) => string
}) {
  if (!sheet) return null
  if (sheet.kind === 'move')
    return (
      <MoveSheet
        sheet={sheet}
        places={places}
        current={placeOf(sheet.id)}
        onClose={onClose}
        kind={kind}
      />
    )
  return (
    <NameSheet
      key={sheet.kind === 'newFolder' ? 'new' : sheet.id}
      sheet={sheet}
      onClose={onClose}
      kind={kind}
    />
  )
}
