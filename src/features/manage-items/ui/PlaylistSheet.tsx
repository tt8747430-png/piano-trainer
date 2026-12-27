import { COVER_PAINTS, type CoverLook } from '@piano/ui/music'
import { MakeSheet, NameField } from '@piano/ui'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  PLAYLIST_NAME_MAX,
  useCollectionMaking,
  usePlaylistName,
  useLibraryLayout,
  type CollectionId,
} from '@/entities/library'
import { nextName } from '@/shared/lib'
import { Button } from '@piano/ui/primitives/button'

export interface PlaylistSheetTarget {
  readonly kind: 'new'
  readonly parent: CollectionId | null
}

export function PlaylistSheet({
  target,
  onOpenChange,
  onMade,
}: {
  target: PlaylistSheetTarget | null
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
        <Button type="submit" form={PLAYLIST_FORM} size="lg" className="w-full">
          {t('playlist.create')}
        </Button>
      }
    >
      {target ? (
        <PlaylistForm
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

export function NewPlaylistPage({ onMade }: { onMade: (id: CollectionId) => void }) {
  const { t } = useTranslation('songs')
  return (
    <div className="flex flex-col gap-6">
      <PlaylistForm
        target={{ kind: 'new', parent: null }}
        onDone={(id) => {
          if (id) onMade(id)
        }}
      />
      <Button type="submit" form={PLAYLIST_FORM} size="lg" className="w-full">
        {t('playlist.create')}
      </Button>
    </div>
  )
}

const PLAYLIST_FORM = 'new-playlist'

function PlaylistForm({
  target,
  onDone,
}: {
  target: PlaylistSheetTarget
  onDone: (id: CollectionId | null) => void
}) {
  const { t } = useTranslation('songs')
  const making = useCollectionMaking('songs')
  const layout = useLibraryLayout()
  const nameOf = usePlaylistName()
  const suggestion = nextName(
    t('playlist.baseName'),
    layout.playlists.map((playlist) => nameOf(playlist)),
  )
  const [name, setName] = useState('')
  const look: CoverLook = {
    picture: 'music',
    paint: COVER_PAINTS[layout.playlists.length % COVER_PAINTS.length] ?? 'sand',
  }
  const typed = name.trim()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onDone(making?.create({ name: typed || suggestion, look, parent: target.parent }) ?? null)
  }
  return (
    <form id={PLAYLIST_FORM} onSubmit={submit} className="flex flex-col gap-6">
      <NameField
        label={t('playlist.name')}
        autoFocus
        value={name}
        placeholder={suggestion}
        enterKeyHint="done"
        maxLength={PLAYLIST_NAME_MAX}
        onChange={(event) => setName(event.target.value)}
      />
    </form>
  )
}
