import { useNavigate } from '@tanstack/react-router'
import type { ShelvedPlaylist } from '@/entities/library'
import { isSongCollectionId, useRepertoire } from '@/entities/piece'
import { DeletePlaylistDialog, NewPlaylistSheet, MoveSheet } from '@/features/manage-items'
import { ExportSheet, useSongFiles, type ExportFiles } from '@/features/files'
import type { LibraryPage } from '../model/use-library-page'
import { AddSongsSheet } from './AddSongsSheet'
import { DeleteAsk } from './DeleteAsk'
import { NewSongSheet } from './NewSongSheet'
import { RecordSheet } from './RecordSheet'

export function LibraryDialogs({
  page,
  playlist,
}: {
  page: LibraryPage
  playlist: ShelvedPlaylist | null
}) {
  const { pending } = page
  const navigate = useNavigate()
  const repertoire = useRepertoire()
  const filesOf = useSongFiles()
  const chosen =
    pending?.kind === 'export-chosen'
      ? pending.songs.flatMap((id) => {
          const piece = repertoire.piece(id)
          return piece ? [filesOf(piece)] : []
        })
      : []
  const chosenFiles: ExportFiles = {
    musicXml: (format) => chosen.forEach((files) => files.musicXml(format)),
    midi: () => chosen.forEach((files) => files.midi()),
    graphics: (format) => chosen.forEach((files) => files.graphics(format)),
    parts: chosen.some((files) => files.parts),
  }
  const collection =
    playlist && isSongCollectionId(playlist.id) && page.may('addSong') ? playlist.id : undefined
  const shut = (open: boolean) => {
    if (!open) page.close()
  }
  return (
    <>
      <MoveSheet
        moving={pending?.kind === 'move' ? pending.moving : null}
        what={pending?.kind === 'move' ? pending.what : ''}
        onOpenChange={(open) => {
          if (open) return
          page.close()
          if (page.select.on) page.select.exit()
        }}
      />
      <NewPlaylistSheet
        target={pending?.kind === 'playlist' ? pending.target : null}
        onOpenChange={shut}
        onMade={(id) =>
          void navigate({ to: '/songs/playlists/$playlistId', params: { playlistId: id } })
        }
      />
      <AddSongsSheet to={pending?.kind === 'add-songs' ? pending.to : null} onClose={page.close} />
      <DeletePlaylistDialog
        playlist={pending?.kind === 'delete-playlist' ? pending.playlist : null}
        onOpenChange={shut}
        onDeleted={() => {
          if (pending?.kind === 'delete-playlist' && pending.playlist.id === playlist?.id)
            page.leave()
        }}
      />
      <DeleteAsk page={page} />
      <NewSongSheet
        open={pending?.kind === 'new-song' && (pending.record !== true || collection !== undefined)}
        onOpenChange={shut}
        playlist={playlist?.id ?? null}
        collection={collection}
      />
      <RecordSheet
        open={pending?.kind === 'new-song' && pending.record === true && collection === undefined}
        onOpenChange={shut}
        playlist={playlist?.id ?? null}
      />
      <ExportSheet
        subject={pending?.kind === 'export-chosen' ? pending.what : null}
        files={chosenFiles}
        onOpenChange={shut}
      />
    </>
  )
}
