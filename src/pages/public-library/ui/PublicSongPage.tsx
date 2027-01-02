import { Link, useLocation, useNavigate, useParams } from '@tanstack/react-router'
import { Flag, FolderOpen, Plus } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import {
  readSharedPattern,
  useEditablePatterns,
  useFigureNames,
  usePatternMaking,
  type SharedPattern,
} from '@/entities/pattern'
import { pieceKey, useSongsRepository, type SharedSong } from '@/entities/piece'
import { useLibraryLayout } from '@/entities/library'
import { useLibraryActs } from '@/features/manage-items'
import { readPublicSong } from '@/features/share'
import type { NetFailure } from '@/shared/api/network'
import type { PublicEntry } from '@/shared/api/public-library'
import { dateSaid, isRecord, useBackOnline } from '@/shared/lib'
import { useKeyName } from '@piano/ui/lib'
import { useAccount } from '@/shared/lib/account'
import { usePublicLibrary } from '@/shared/lib/public-library'
import { Button, say, ScreenHeader, StatusDot, StatusMessage } from '@piano/ui'
import { PatternPreview, SongPreview } from '@/widgets/score-view'
import { LoadFailed, ReportDialog } from '@/widgets/collection'
import { About, Byline, Facts, ItemFrame, ReadingItem } from './PublicItemParts'
import { RateStars } from './RateStars'

type Reading =
  | { readonly kind: 'reading' }
  | { readonly kind: 'gone' }
  | { readonly kind: 'unreadable'; readonly entry: PublicEntry }
  | { readonly kind: 'failed'; readonly reason: NetFailure }
  | {
      readonly kind: 'song'
      readonly entry: PublicEntry
      readonly song: SharedSong
      readonly ownSource: string | undefined
    }
  | { readonly kind: 'pattern'; readonly entry: PublicEntry; readonly pattern: SharedPattern }

const named = (body: unknown, name: object): unknown =>
  isRecord(body) ? { ...body, ...name } : body

function useItem(itemId: string) {
  const library = usePublicLibrary()
  const [reading, setReading] = useState<Reading>({ kind: 'reading' })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    void library.item(itemId).then((result) => {
      if (!current) return
      if (!result.ok)
        return setReading(
          result.reason === 'refused'
            ? { kind: 'gone' }
            : { kind: 'failed', reason: result.reason },
        )
      const found = result.value
      if (!found) return setReading({ kind: 'gone' })
      if (found.entry.kind === 'pattern') {
        const pattern =
          readSharedPattern(named(found.body, { name: found.entry.title })) ??
          readSharedPattern(found.body)
        return setReading(
          pattern
            ? { kind: 'pattern', entry: found.entry, pattern }
            : { kind: 'unreadable', entry: found.entry },
        )
      }
      const song = readPublicSong(named(found.body, { title: found.entry.title }))
      setReading(
        song
          ? { kind: 'song', entry: found.entry, song, ownSource: found.ownSource }
          : { kind: 'unreadable', entry: found.entry },
      )
    })
    return () => {
      current = false
    }
  }, [library, itemId, attempt])
  const retry = () => {
    setReading({ kind: 'reading' })
    setAttempt((count) => count + 1)
  }
  useBackOnline(reading.kind === 'failed' && reading.reason === 'offline', retry)
  const updated = (change: Partial<Pick<PublicEntry, 'rating' | 'saves'>>) =>
    setReading((now) =>
      now.kind === 'song' || now.kind === 'pattern'
        ? { ...now, entry: { ...now.entry, ...change } }
        : now,
    )
  return { reading, updated, retry }
}

function PublicItemProblem({
  reading,
  onRetry,
}: {
  reading: Extract<Reading, { kind: 'gone' | 'unreadable' | 'failed' }>
  onRetry: () => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  if (reading.kind === 'failed') return <LoadFailed reason={reading.reason} onRetry={onRetry} />
  return (
    <StatusMessage
      kind="missing"
      title={t(
        reading.kind === 'gone'
          ? 'public.gone'
          : reading.entry.kind === 'pattern'
            ? 'public.unreadablePattern'
            : 'public.unreadableSong',
      )}
      {...(reading.kind === 'unreadable' ? { description: t('public.unreadableWhy') } : {})}
      action={
        <Button
          tone="outline"
          render={<Link to="/songs" search={{ view: 'explore' }} />}
          size="large"
        >
          {t('common:notFound.toExplore')}
        </Button>
      }
    />
  )
}

export function PublicSongPage() {
  const { itemId } = useParams({ from: '/shell/songs/public/$itemId' })
  return <PublicItem key={itemId} itemId={itemId} />
}

function PublicItem({ itemId }: { itemId: string }) {
  const { t } = useTranslation(['songs', 'common'])
  const titleSoFar = useLocation({ select: (location) => location.state.title })
  const library = usePublicLibrary()
  const { account } = useAccount()
  const songs = useSongsRepository()
  const making = usePatternMaking()
  const figureNames = useFigureNames()
  const navigate = useNavigate()
  const { t: tm, i18n } = useTranslation(['music', 'piece'])
  const keyName = useKeyName()
  const keyLabel = tm('music:key.label')
  const timeLabel = tm('piece:time')
  const { reading, updated, retry } = useItem(itemId)
  const [reporting, setReporting] = useState(false)
  const ownSource = reading.kind === 'song' ? reading.ownSource : undefined
  const copy = useSyncExternalStore(songs.subscribe, () =>
    ownSource && songs.item(ownSource) ? ownSource : songs.making?.copiedFrom(itemId),
  )
  const { trash } = useLibraryLayout()
  const { untrash } = useLibraryActs()
  const trashed = trash.some(({ id }) => id === copy)
  const kept = trashed ? undefined : copy
  const editable = useEditablePatterns()
  const keptPattern =
    reading.kind === 'pattern'
      ? editable.find(
          (pattern) => pattern.rh === reading.pattern.rh && pattern.lh === reading.pattern.lh,
        )?.id
      : undefined
  const add = () => {
    if (copy && trashed) return untrash([copy])
    if (reading.kind === 'song' && !kept)
      songs.making?.add(reading.song, { author: reading.entry.authorName, publicId: itemId })
    else if (reading.kind === 'pattern' && !keptPattern && !making?.create(reading.pattern))
      return say(t('public.notAdded'))
    if (account)
      void library.save(itemId).then((saved) => {
        if (saved.ok) updated({ saves: saved.value })
      })
  }
  const open = () => {
    if (kept) void navigate({ to: '/songs/$pieceId', params: { pieceId: kept } })
    else if (keptPattern)
      void navigate({
        to: '/practice/accompaniment/patterns/$patternId',
        params: { patternId: keptPattern },
      })
  }
  const title =
    reading.kind === 'song'
      ? reading.song.title
      : reading.kind === 'pattern'
        ? reading.pattern.name
        : reading.kind === 'unreadable'
          ? reading.entry.title
          : reading.kind !== 'gone' && titleSoFar
            ? titleSoFar
            : t('common:nav.explore')
  if (reading.kind !== 'song' && reading.kind !== 'pattern')
    return (
      <div className="flex flex-col gap-6">
        <ScreenHeader
          title={title}
          titleStyle={reading.kind === 'reading' && !titleSoFar ? 'on-page' : 'bar'}
          back
        />
        {reading.kind === 'reading' ? (
          <ReadingItem label={t('shared.reading')} />
        ) : (
          <PublicItemProblem reading={reading} onRetry={retry} />
        )}
      </div>
    )
  const { entry } = reading
  const owned = reading.kind === 'song' ? kept : keptPattern
  const hands = figureNames(reading.kind === 'pattern' ? reading.pattern : {})
  const keyFacts =
    reading.kind === 'song'
      ? [
          { name: t('public.composer'), value: entry.meta.composer ?? '' },
          {
            name: t('public.type'),
            value: entry.meta.type ? t(`public.types.${entry.meta.type}`) : '',
          },
          {
            name: keyLabel,
            value: keyName(pieceKey({ id: itemId, kind: 'song', title, ...reading.song.music })),
            phoneOnly: true,
          },
          { name: timeLabel, value: reading.song.music.meter, phoneOnly: true },
        ]
      : [
          { name: t('public.rightHand'), value: hands.rh ?? '' },
          { name: t('public.leftHand'), value: hands.lh ?? '' },
        ]
  const facts = [
    ...keyFacts,
    {
      name: t('public.publishedOn'),
      value: dateSaid(entry.publishedAt, i18n.language),
    },
  ].filter((fact) => fact.value !== '')
  const head = (
    <>
      <Byline entry={entry} />
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <StatusDot state="good" />
        {owned ? t('explore.yours') : t('explore.notYours')}
      </p>
      <Button icon={owned ? FolderOpen : Plus} onClick={owned ? open : add} size="large">
        {owned ? t('explore.open') : t('explore.add')}
      </Button>
    </>
  )
  const rule = <hr className="border-border" />
  const about = (
    <>
      <RateStars itemId={itemId} rating={entry.rating} onRated={(rating) => updated({ rating })} />
      <About entry={entry} />
      <div className="flex flex-col gap-4">
        <Facts facts={facts} tags={entry.meta.tags ?? []} />
      </div>
    </>
  )
  const report = (
    <Button
      tone="ghost"
      icon={Flag}
      className="-ms-4 self-start"
      onClick={() => setReporting(true)}
    >
      {t(reading.kind === 'song' ? 'public.reportSong' : 'public.reportPattern')}
    </Button>
  )
  const music =
    reading.kind === 'song' ? (
      <SongPreview song={reading.song} />
    ) : (
      <PatternPreview pattern={reading.pattern} />
    )
  return (
    <div className="flex flex-col gap-6 pb-8">
      <ScreenHeader title={title} back />
      <ItemFrame
        head={head}
        music={music}
        about={
          <>
            {rule}
            {about}
            {rule}
            {report}
          </>
        }
      />
      <ReportDialog
        itemId={itemId}
        kind={entry.kind}
        open={reporting}
        onOpenChange={setReporting}
      />
    </div>
  )
}
