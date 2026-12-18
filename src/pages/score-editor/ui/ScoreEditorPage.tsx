import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  entryById,
  entryTitles,
  isDegreePiece,
  isPiece,
  musicOf,
  selectPersonalSong,
  shelfOf,
  usePieces,
  usePiecesStoreApi,
  type ChartPiece,
} from '@/entities/piece'
import {
  DraftSaid,
  draftWithMusic,
  useDraftActs,
  useCollectionSongDraft,
  useOriginalDraft,
} from '@/features/edit-score'
import { useLocale } from '@/shared/i18n'
import { OPEN_PUBLISH } from '@/shared/lib'
import { editsContent, useAccount } from '@/shared/lib/account'
import { ButtonLink, NotFound, NotOpen } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { editorTarget, originalTarget } from '../model/editor-target'
import { ScoreEditor } from './ScoreEditor'
import { EditorGate } from './EditorGate'

function Editing({ id }: { id: string }) {
  const { t } = useTranslation('common')
  const { bar, credits, ver } = useSearch({ from: '/full-screen/edit/$pieceId' })
  const pieces = usePiecesStoreApi()
  const [target] = useState(() => editorTarget(pieces.getState(), id, ver))
  const gone = usePieces(
    (state) => target?.kind === 'song' && selectPersonalSong(state, target.id) === undefined,
  )
  if (!target || gone)
    return (
      <NotFound>
        <ButtonLink render={<Link to="/songs" />}>{t('notFound.toSongs')}</ButtonLink>
      </NotFound>
    )
  return <ScoreEditor target={target} bar={bar} credits={credits} />
}

function EditingOriginal({ piece }: { piece: ChartPiece }) {
  const { t } = useTranslation('editor')
  const locale = useLocale()
  const { bar, credits } = useSearch({ from: '/full-screen/edit/$pieceId' })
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
  const toPublish = {
    link: <Link {...publishRoute} onClick={() => void draft.flush()} />,
    open: () => void draft.flush().then(() => navigate(publishRoute)),
  }
  const { acts, dialogs } = useDraftActs({
    draft,
    title: entryTitles(piece, locale).primary,
    unreadable: t('original.unreadable'),
    onReset: draft.reopen,
    toPublish,
  })
  const target = useMemo(() => {
    if (load.state !== 'ready') return null
    const opened = load.value
    return originalTarget(piece, musicOf(opened), (music) => save(draftWithMusic(opened, music)))
  }, [load, piece, save])
  if (load.state === 'loading')
    return (
      <EditorGate>
        <NotOpen kind="opening" line={t('original.opening')} />
      </EditorGate>
    )
  if (load.state === 'failed' || !target)
    return (
      <EditorGate>
        <NotOpen
          kind={load.state === 'failed' && load.reason === 'offline' ? 'offline' : 'failed'}
          line={t(
            load.state === 'failed' && load.reason === 'offline'
              ? 'original.offline'
              : 'original.failed',
          )}
        >
          <Button onClick={draft.reopen}>{t('original.retry')}</Button>
        </NotOpen>
      </EditorGate>
    )
  return (
    <ScoreEditor
      key={draft.opened}
      target={target}
      bar={bar}
      credits={credits}
      draft={{ status: <DraftSaid draft={draft} />, acts, dialogs }}
    />
  )
}

function MadeOriginal({ id }: { id: string }) {
  const { t } = useTranslation('editor')
  const load = useCollectionSongDraft(id)
  if (load.state === 'loading')
    return (
      <EditorGate>
        <NotOpen kind="opening" line={t('original.opening')} />
      </EditorGate>
    )
  if (load.state === 'failed')
    return (
      <EditorGate>
        <NotOpen
          kind={load.reason === 'offline' ? 'offline' : 'failed'}
          line={t(load.reason === 'offline' ? 'original.offline' : 'original.failed')}
        />
      </EditorGate>
    )
  if (load.state === 'none')
    return (
      <EditorGate>
        <NotOpen kind="missing" line={t('original.gone')}>
          <ButtonLink render={<Link to="/songs" />}>{t('original.toSongs')}</ButtonLink>
        </NotOpen>
      </EditorGate>
    )
  return <EditingOriginal piece={load.song} />
}

export function ScoreEditorPage() {
  const { pieceId } = useParams({ from: '/full-screen/edit/$pieceId' })
  const { account } = useAccount()
  const pieces = usePiecesStoreApi()
  if (editsContent(account)) {
    const entry = entryById(pieceId)
    if (entry && isPiece(entry) && !isDegreePiece(entry))
      return <EditingOriginal key={pieceId} piece={entry} />
    if (!entry && !selectPersonalSong(pieces.getState(), pieceId))
      return <MadeOriginal key={pieceId} id={pieceId} />
  }
  return <Editing key={pieceId} id={pieceId} />
}
