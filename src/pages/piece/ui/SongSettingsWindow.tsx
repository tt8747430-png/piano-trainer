import { useNavigate, useRouter } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { placeIn, usePlaylistName, useLibraryLayout } from '@/entities/library'
import {
  hasEditableOriginal,
  isDegreePiece,
  selectHasVersion,
  usePieces,
  useSongEditing,
  useSongsRepository,
  type ChartPiece,
  type Piece,
  type PieceId,
} from '@/entities/piece'
import { selectView } from '@/entities/views'
import { useOriginalDraft } from '@/features/edit-score'
import {
  MovePlaces,
  NewPlaylistPage,
  useLibraryActs,
  useSongActions,
  useDuplicateSong,
} from '@/features/manage-items'
import { songToShare, useShareSong } from '@/features/share'
import { SongExportRows } from '@/features/files'
import {
  pathTo,
  type SettingsWindowPage,
  type SettingsWindowState,
  useForgetScreens,
} from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { Group, Row, AdaptiveDialog } from '@piano/ui'
import { PublishRow } from '@/widgets/document'
import { useSongByline } from '../model/use-song-byline'
import { useSongPublish } from '../model/use-song-publish'
import { ResetVersionAsk } from './ResetVersionAsk'
import { OriginalPublish, SongPublish } from './SongPublish'
import { SongCoverPicker } from './SongCover'

export function SongSettingsWindow({
  piece,
  open,
  onOpenChange,
  page,
  onPage,
}: { piece: Piece } & SettingsWindowState) {
  const { t } = useTranslation(['piece', 'songs', 'editor', 'common'])
  const { account } = useAccount()
  const editing = useSongEditing(piece.id)
  const songs = useSongsRepository()
  const hasVersion = usePieces((state) => selectHasVersion(state, piece.id))
  const { item, title, publishing } = useSongPublish(piece)
  const shareSong = useShareSong()
  const router = useRouter()
  const layout = useLibraryLayout()
  const playlistName = usePlaylistName()
  const library = useSongActions(piece)
  const [asking, setAsking] = useState(false)
  const toPublish = () => onPage('publish')
  const navigate = useNavigate()
  const duplicate = useDuplicateSong(piece, title)
  const acts = useLibraryActs()
  const forget = useForgetScreens()
  const trash = (id: PieceId) => {
    forget(
      pathTo('/songs/$pieceId', { pieceId: id }),
      pathTo('/play/$pieceId', { pieceId: id }),
      pathTo('/edit/$pieceId', { pieceId: id }),
    )
    void navigate({ to: '/songs', replace: true }).then(() => acts.trash([id]))
  }
  const danger = useRef<HTMLDivElement>(null)
  const inLibrary = piece.kind !== 'study'
  const place = placeIn(layout, piece.id)
  const playlist =
    place === 'archived'
      ? t('settings.archived')
      : place?.playlist
        ? playlistName(
            layout.playlists.find((each) => each.id === place.playlist) ?? { id: place.playlist },
          )
        : t('songs:library.home')
  const shareable = !(editing && isDegreePiece(piece))
  const share = () => {
    const what = songToShare(
      songs,
      piece,
      title,
      selectView(
        router.options.context.views.getState(),
        pathTo('/play/$pieceId', { pieceId: piece.id }),
      ),
    )
    if (what) shareSong(what)
  }
  const byline = useSongByline(piece)
  const removable = editing
    ? ({ kind: 'song', id: piece.id, title } as const)
    : hasVersion
      ? ({ kind: 'version', id: piece.id, title } as const)
      : null
  const archived = place === 'archived'
  const original =
    editsContent(account) && hasEditableOriginal(piece.id) && !isDegreePiece(piece) ? piece : null
  const shown = page === 'publish' && !item && !original ? 'settings' : page
  return (
    <AdaptiveDialog
      size="tall"
      open={open}
      onOpenChange={onOpenChange}
      title={t(TITLES[shown])}
      back={
        shown === 'settings'
          ? undefined
          : shown === 'newPlaylist'
            ? { label: t('songs:library.addToPlaylist'), onClick: () => onPage('playlist') }
            : { label: t('common:nav.settings'), onClick: () => onPage('settings') }
      }
    >
      {shown === 'publish' ? (
        item ? (
          <SongPublish piece={piece} item={item} publishing={publishing} />
        ) : original ? (
          <OriginalPublish piece={original} title={title} />
        ) : null
      ) : shown === 'export' ? (
        <SongExportRows piece={piece} onDone={() => onPage('settings')} />
      ) : shown === 'playlist' ? (
        <MovePlaces
          moving={{ songs: [piece.id], playlists: [] }}
          onDone={() => onPage('settings')}
          onNew={() => onPage('newPlaylist')}
        />
      ) : shown === 'newPlaylist' ? (
        <NewPlaylistPage
          onMade={(id) => {
            onPage('settings')
            acts.move({ songs: [piece.id], playlists: [] }, id)
          }}
        />
      ) : (
        <div className="flex flex-col gap-6">
          <Row
            as="static"
            size="head"
            lead={<SongCoverPicker piece={piece} />}
            title={title}
            detail={byline}
          />
          {inLibrary ? (
            <Group title={t('settings.library')}>
              {archived || !library.actions.some((each) => each.key === 'move') ? null : (
                <Row
                  title={t('settings.playlist')}
                  value={playlist}
                  opens
                  onClick={() => onPage('playlist')}
                />
              )}
              {duplicate ? (
                <Row tone="link" title={t('settings.duplicate')} onClick={duplicate} />
              ) : null}
              <Row
                tone={archived ? 'link' : 'destructive'}
                title={t(archived ? 'songs:library.restore' : 'songs:library.archive')}
                onClick={() =>
                  library.actions
                    .find((each) => each.key === (archived ? 'restore' : 'archive'))
                    ?.onSelect()
                }
              />
            </Group>
          ) : null}
          <Group title={t('settings.share')}>
            {item ? (
              <Row
                title={t('editor:publishPage.open')}
                value={t(
                  publishing.state === 'published'
                    ? 'editor:publishPage.standing.published'
                    : publishing.state === 'changed'
                      ? 'editor:publishPage.standing.changed'
                      : 'editor:publishPage.standing.unpublished',
                )}
                opens
                onClick={toPublish}
              />
            ) : original ? (
              <OriginalPublishRow piece={original} onOpen={toPublish} />
            ) : null}
            {shareable ? <Row tone="link" title={t('settings.shareLink')} onClick={share} /> : null}
            <Row
              title={t('songs:export.title')}
              value={t('settings.exportLine')}
              opens
              onClick={() => onPage('export')}
            />
          </Group>
          {removable ? (
            <div ref={danger} className="-mt-2">
              <Group tone="destructive">
                <Row
                  tone="destructive"
                  title={t(removable.kind === 'song' ? 'settings.deleteSong' : 'reset')}
                  onClick={() =>
                    removable.kind === 'song' ? trash(removable.id) : setAsking(true)
                  }
                />
              </Group>
            </div>
          ) : null}
        </div>
      )}
      {removable?.kind === 'version' ? (
        <ResetVersionAsk
          piece={removable}
          open={asking}
          onOpenChange={setAsking}
          returnTo={danger}
        />
      ) : null}
    </AdaptiveDialog>
  )
}

const TITLES = {
  settings: 'settings.title',
  publish: 'editor:publishPage.title',
  export: 'songs:export.title',
  playlist: 'songs:library.addToPlaylist',
  newPlaylist: 'songs:playlist.new',
} as const satisfies Record<SettingsWindowPage, string>

function OriginalPublishRow({ piece, onOpen }: { piece: ChartPiece; onOpen: () => void }) {
  const draft = useOriginalDraft(piece)
  return <PublishRow kind="piece" id={piece.id} draft={draft} onOpen={onOpen} />
}
