import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FOLDER_NAME_MAX,
  FOLDER_PAINTS,
  useCollectionMaking,
  useFolderName,
  useLibraryLayout,
  type CollectionId,
  type FolderLook,
} from '@/entities/library'
import { nextName } from '@/shared/lib'
import { MakeSheet, NameField } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

export interface FolderSheetTarget {
  readonly kind: 'new'
  readonly parent: CollectionId | null
}

export function FolderSheet({
  target,
  onOpenChange,
  onMade,
}: {
  target: FolderSheetTarget | null
  onOpenChange: (open: boolean) => void
  onMade?: (id: CollectionId) => void
}) {
  const { t } = useTranslation('songs')
  return (
    <MakeSheet
      open={target !== null}
      onOpenChange={onOpenChange}
      title={t('playlist.new')}
      footer={
        <Button type="submit" form={FOLDER_FORM} size="lg" className="w-full">
          {t('playlist.create')}
        </Button>
      }
    >
      {target ? (
        <FolderForm
          target={target}
          onDone={(id) => {
            onOpenChange(false)
            if (id) onMade?.(id)
          }}
        />
      ) : null}
    </MakeSheet>
  )
}

export function NewFolderPage({ onMade }: { onMade: (id: CollectionId) => void }) {
  const { t } = useTranslation('songs')
  return (
    <div className="flex flex-col gap-6">
      <FolderForm
        target={{ kind: 'new', parent: null }}
        onDone={(id) => {
          if (id) onMade(id)
        }}
      />
      <Button type="submit" form={FOLDER_FORM} size="lg" className="w-full">
        {t('playlist.create')}
      </Button>
    </div>
  )
}

const FOLDER_FORM = 'new-folder'

function FolderForm({
  target,
  onDone,
}: {
  target: FolderSheetTarget
  onDone: (id: CollectionId | null) => void
}) {
  const { t } = useTranslation('songs')
  const making = useCollectionMaking('songs')
  const layout = useLibraryLayout()
  const nameOf = useFolderName()
  const suggestion = nextName(
    t('playlist.baseName'),
    layout.folders.map((folder) => nameOf(folder)),
  )
  const [name, setName] = useState('')
  const look: FolderLook = {
    picture: 'music',
    paint: FOLDER_PAINTS[layout.folders.length % FOLDER_PAINTS.length] ?? 'sand',
  }
  const typed = name.trim()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onDone(making?.create({ name: typed || suggestion, look, parent: target.parent }) ?? null)
  }
  return (
    <form id={FOLDER_FORM} onSubmit={submit} className="flex flex-col gap-6">
      <NameField
        label={t('playlist.name')}
        autoFocus
        value={name}
        placeholder={suggestion}
        enterKeyHint="done"
        maxLength={FOLDER_NAME_MAX}
        onChange={(event) => setName(event.target.value)}
      />
    </form>
  )
}
