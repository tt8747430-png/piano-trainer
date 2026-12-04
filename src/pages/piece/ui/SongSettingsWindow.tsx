import { useNavigate, useRouter } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { placeIn, useFolderName, useLibraryLayout } from '@/entities/library'
import {
  hasEditableOriginal,
  isDegreePiece,
  isOwnSongId,
  selectHasVersion,
  usePieces,
  usePiecesStoreApi,
  type ChartPiece,
  type Piece,
  type PieceId,
} from '@/entities/piece'
import { useTakesStoreApi } from '@/entities/take'
import { selectView } from '@/entities/views'
import { useOriginalDraft } from '@/features/edit-original'
import { deleteSong, duplicateSong } from '@/features/edit-piece'
import {
  MovePlaces,
  NewFolderPage,
  useLibraryActs,
  useSongActions,
} from '@/features/manage-library'
import { ShareSaid, songToShare, useShareSong } from '@/features/share-song'
import { SongExportRows } from '@/features/song-files'
import { useForgetScreens, type SettingsWindowPage, type SettingsWindowState } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import {
  ActionRow,
  DangerGroup,
  DangerRow,
  RowButton,
  sayUndo,
  SettingsGroup,
  SettingsWindow,
  ThingHead,
} from '@/shared/ui'
import { PublishRow } from '@/widgets/content-editor'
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
  const { t } = useTranslation(['piece', 'songs', 'editor'])
  const { account } = useAccount()
  const own = isOwnSongId(piece.id) ? piece.id : null
  const hasVersion = usePieces((state) => selectHasVersion(state, piece.id))
  const { item, title, publishing } = useSongPublish(piece)
  const shared = useShareSong()
  const router = useRouter()
  const layout = useLibraryLayout()
  const folderName = useFolderName()
  const library = useSongActions(piece)
  const [asking, setAsking] = useState(false)
  const toPublish = () => onPage('publish')
  const piecesStore = usePiecesStoreApi()
  const navigate = useNavigate()
  const copyable = !isDegreePiece(piece)
  const takesStore = useTakesStoreApi()
  const duplicate = () => {
    if (isDegreePiece(piece)) return
    const copy = t('settings.copyTitle', { title })
    const id = duplicateSong(piecesStore, piece, copy)
    sayUndo(t('settings.duplicated', { title: copy }), () =>
      deleteSong(piecesStore, takesStore, id),
    )
  }
  const acts = useLibraryActs()
  const forget = useForgetScreens()
  const trash = (id: PieceId) => {
    forget(`/songs/${id}`, `/play/${id}`, `/edit/${id}`)
    void navigate({ to: '/songs', replace: true }).then(() => acts.trash([id]))
  }
  const danger = useRef<HTMLDivElement>(null)
  const inLibrary = piece.kind !== 'study'
  const place = placeIn(layout, piece.id)
  const folder =
    place === 'archived'
      ? t('settings.archived')
      : place?.folder
        ? folderName(
            layout.folders.find((each) => each.id === place.folder) ?? { id: place.folder },
          )
        : t('settings.home')
  const shareable = !(own && isDegreePiece(piece))
  const share = () => {
    const what = songToShare(
      piece,
      title,
      selectView(router.options.context.views.getState(), `/play/${piece.id}`),
    )
    if (what) shared.share(what)
  }
  const byline = useSongByline(piece)
  const ownMusic = own
    ? ({ kind: 'song', id: own, title } as const)
    : hasVersion
      ? ({ kind: 'version', id: piece.id, title } as const)
      : null
  const archived = place === 'archived'
  const original =
    editsContent(account) && hasEditableOriginal(piece.id) && !isDegreePiece(piece) ? piece : null
  const shown = page === 'publish' && !item && !original ? 'settings' : page
  return (
    <SettingsWindow
      open={open}
      onOpenChange={onOpenChange}
      title={t(TITLES[shown])}
      backTo={shown === 'newFolder' ? t('songs:move.title') : undefined}
      onBack={
        shown === 'settings'
          ? undefined
          : () => onPage(shown === 'newFolder' ? 'folder' : 'settings')
      }
    >
      <ShareSaid said={shared.said} />
      {shown === 'publish' ? (
        item ? (
          <SongPublish piece={piece} item={item} publishing={publishing} />
        ) : original ? (
          <OriginalPublish piece={original} title={title} />
        ) : null
      ) : shown === 'export' ? (
        <SongExportRows piece={piece} onDone={() => onPage('settings')} />
      ) : shown === 'folder' ? (
        <MovePlaces
          moving={{ songs: [piece.id], folders: [] }}
          onDone={() => onPage('settings')}
          onNew={() => onPage('newFolder')}
        />
      ) : shown === 'newFolder' ? (
        <NewFolderPage
          onMade={(id) => {
            onPage('settings')
            acts.move({ songs: [piece.id], folders: [] }, id)
          }}
        />
      ) : (
        <div className="flex flex-col gap-6">
          <ThingHead mark={<SongCoverPicker piece={piece} />} name={title} line={byline} />
          {inLibrary ? (
            <SettingsGroup flush title={t('settings.library')}>
              {archived || !library.actions.some((each) => each.key === 'move') ? null : (
                <RowButton
                  title={t('settings.folder')}
                  value={folder}
                  opens
                  onClick={() => onPage('folder')}
                />
              )}
              {copyable ? <ActionRow title={t('settings.duplicate')} onClick={duplicate} /> : null}
              <ActionRow
                title={t(archived ? 'songs:library.restore' : 'songs:library.archive')}
                onClick={() =>
                  library.actions
                    .find((each) => each.key === (archived ? 'restore' : 'archive'))
                    ?.onSelect()
                }
              />
            </SettingsGroup>
          ) : null}
          <SettingsGroup flush title={t('settings.share')}>
            {item ? (
              <RowButton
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
            {shareable ? <ActionRow title={t('settings.shareLink')} onClick={share} /> : null}
            <RowButton
              title={t('songs:export.action')}
              value={t('settings.exportLine')}
              opens
              onClick={() => onPage('export')}
            />
          </SettingsGroup>
          {ownMusic ? (
            <div ref={danger} className="-mt-2">
              <DangerGroup>
                <DangerRow
                  title={t(ownMusic.kind === 'song' ? 'settings.deleteSong' : 'reset')}
                  onClick={() => (ownMusic.kind === 'song' ? trash(ownMusic.id) : setAsking(true))}
                />
              </DangerGroup>
            </div>
          ) : null}
        </div>
      )}
      {ownMusic?.kind === 'version' ? (
        <ResetVersionAsk
          piece={ownMusic}
          open={asking}
          onOpenChange={setAsking}
          returnTo={danger}
        />
      ) : null}
    </SettingsWindow>
  )
}

const TITLES = {
  settings: 'settings.title',
  publish: 'editor:publishPage.title',
  export: 'songs:export.title',
  folder: 'songs:move.title',
  newFolder: 'songs:folder.new',
} as const satisfies Record<SettingsWindowPage, string>

function OriginalPublishRow({ piece, onOpen }: { piece: ChartPiece; onOpen: () => void }) {
  const draft = useOriginalDraft(piece)
  return <PublishRow kind="piece" id={piece.id} draft={draft} onOpen={onOpen} />
}
