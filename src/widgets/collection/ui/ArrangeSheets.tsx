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
import { say, Sheet, SheetContent, NameDialog } from '@piano/ui'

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
        <ul className="card flex flex-col rows-hairline overflow-hidden">
          {places.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                aria-current={place.id === current ? 'true' : undefined}
                onClick={() => {
                  onClose()
                  if (place.id !== current) move(sheet, place)
                }}
                className="flex min-h-12 w-full items-center gap-3 px-4 text-left transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
              >
                <Folder aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1">{place.name}</span>
                {place.id === sheet.home ? (
                  <span className="text-sm text-muted-foreground">
                    {t('library.edit.originalPlace')}
                  </span>
                ) : null}
                {place.id === current ? (
                  <Check aria-hidden className="size-5 shrink-0 text-chosen-solid" />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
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
