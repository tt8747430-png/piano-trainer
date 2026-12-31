import { useLocale } from '@piano/ui/lib'
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  entryById,
  entryTitles,
  isDegreePiece,
  isPiece,
  musicOf,
  shelfOf,
  usePiecesStoreApi,
  useSong,
  useSongsRepository,
  type ChartPiece,
} from '@/entities/piece'
import {
  DraftStatus,
  draftWithMusic,
  useDraftActs,
  useCollectionSongDraft,
  useOriginalDraft,
  editorTarget,
  originalTarget,
} from '@/features/edit-score'
import { OPEN_PUBLISH } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { StatusMessage, Button } from '@piano/ui'
import { ScoreEditor } from './ScoreEditor'
import { EditorGate } from './EditorGate'

function Editing({ id }: { id: string }) {
  const { t } = useTranslation('common')
  const { ver, ...opening } = useSearch({ from: '/full-screen/edit/$pieceId' })
  const pieces = usePiecesStoreApi()
  const songs = useSongsRepository()
  const [target] = useState(() => editorTarget(songs, pieces.getState(), id, ver))
  const gone = useSong(id) === undefined && target?.kind === 'song'
  if (!target || gone)
    return (
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/songs" />}>
            {t('notFound.toSongs')}
          </Button>
        }
      />
    )
  return <ScoreEditor target={target} opening={opening} />
}

function EditingOriginal({ piece }: { piece: ChartPiece }) {
  const { t } = useTranslation('editor')
  const locale = useLocale()
  const opening = useSearch({ from: '/full-screen/edit/$pieceId' })
  const draft = useOriginalDraft(piece)
  const navigate = useNavigate()
  const { load, save } = draft
  const publishRoute = {
    to:
      shelfOf(piece.kind) === 'practice'
        ? '/practice/accompaniment/studies/$pieceId'
        : '/songs/$pieceId',
    params: { pieceId: piece.id },
    state: OPEN_PUBLISH,
  } as const
  const { acts, versions } = useDraftActs({
    draft,
    title: entryTitles(piece, locale).primary,
    unreadable: t('original.unreadable'),
    onReset: draft.reopen,
    onPublish: () => void draft.flush().then(() => navigate(publishRoute)),
  })
  const target = useMemo(() => {
    if (load.state !== 'ready') return null
    const opened = load.value
    return originalTarget(piece, musicOf(opened), (music) => save(draftWithMusic(opened, music)))
  }, [load, piece, save])
  if (load.state === 'loading')
    return (
      <EditorGate>
        <StatusMessage kind="loading" />
      </EditorGate>
    )
  if (load.state === 'failed' || !target)
    return (
      <EditorGate>
        <StatusMessage
          kind={load.state === 'failed' && load.reason === 'offline' ? 'offline' : 'failed'}
          onRetry={draft.reopen}
        />
      </EditorGate>
    )
  return (
    <ScoreEditor
      key={draft.opened}
      target={target}
      opening={opening}
      draft={{ status: <DraftStatus compact={false} draft={draft} />, acts, versions }}
    />
  )
}

function CollectionSongEditor({ id }: { id: string }) {
  const { t } = useTranslation(['editor', 'common'])
  const { load, retry } = useCollectionSongDraft(id)
  if (load.state === 'loading')
    return (
      <EditorGate>
        <StatusMessage kind="loading" />
      </EditorGate>
    )
  if (load.state === 'failed')
    return (
      <EditorGate>
        <StatusMessage kind={load.reason === 'offline' ? 'offline' : 'failed'} onRetry={retry} />
      </EditorGate>
    )
  if (load.state === 'none')
    return (
      <EditorGate>
        <StatusMessage
          kind="missing"
          title={t('original.gone')}
          action={
            <Button tone="outline" render={<Link to="/songs" />} size="large">
              {t('common:notFound.toSongs')}
            </Button>
          }
        />
      </EditorGate>
    )
  return <EditingOriginal piece={load.song} />
}

export function ScoreEditorPage() {
  const { pieceId } = useParams({ from: '/full-screen/edit/$pieceId' })
  const { ver } = useSearch({ from: '/full-screen/edit/$pieceId' })
  const { account, ready } = useAccount()
  const songs = useSongsRepository()
  if (!ready)
    return (
      <EditorGate>
        <StatusMessage kind="loading" />
      </EditorGate>
    )
  if (editsContent(account)) {
    const entry = entryById(pieceId)
    if (entry && isPiece(entry) && !isDegreePiece(entry))
      return <EditingOriginal key={pieceId} piece={entry} />
    if (!songs.item(pieceId)) return <CollectionSongEditor key={pieceId} id={pieceId} />
  }
  return <Editing key={`${pieceId}/${ver ?? 'original'}`} id={pieceId} />
}
