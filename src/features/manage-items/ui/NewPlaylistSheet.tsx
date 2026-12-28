import { COVER_PAINTS, type CoverLook } from '@piano/ui/music'
import { AdaptiveDialog, TextField } from '@piano/ui'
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

export function NewPlaylistSheet({
  target,
  onOpenChange,
  onMade,
}: {
  target: PlaylistSheetTarget | null
  onOpenChange: (open: boolean) => void
  onMade?: (id: CollectionId) => void
}) {
  const { t } = useTranslation('songs')
  const playlist = useNewPlaylist(target?.parent ?? null)
  const close = () => {
    playlist.clear()
    onOpenChange(false)
  }
  return (
    <AdaptiveDialog
      open={target !== null}
      onOpenChange={(open) => (open ? onOpenChange(true) : close())}
      title={t('playlist.new')}
      submit={{
        label: t('playlist.create'),
        onSubmit: () => {
          const id = playlist.create()
          close()
          if (id) onMade?.(id)
        },
      }}
    >
      {playlist.field}
    </AdaptiveDialog>
  )
}

export function NewPlaylistPage({ onMade }: { onMade: (id: CollectionId) => void }) {
  const { t } = useTranslation('songs')
  const playlist = useNewPlaylist(null)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const id = playlist.create()
    if (id) onMade(id)
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      {playlist.field}
      <Button type="submit" size="lg" className="w-full">
        {t('playlist.create')}
      </Button>
    </form>
  )
}

function useNewPlaylist(parent: CollectionId | null) {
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
  return {
    clear: () => setName(''),
    create: () => making?.create({ name: name.trim() || suggestion, look, parent }) ?? null,
    field: (
      <TextField
        holds="name"
        label={t('playlist.name')}
        autoFocus
        value={name}
        placeholder={suggestion}
        maxLength={PLAYLIST_NAME_MAX}
        onChange={setName}
      />
    ),
  }
}
