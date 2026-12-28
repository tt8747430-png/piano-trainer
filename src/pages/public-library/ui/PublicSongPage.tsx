import { Link, useNavigate, useParams } from '@tanstack/react-router'
import { Flag, FolderOpen, Plus } from 'lucide-react'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import {
  figureBook,
  readSharedPattern,
  useEditablePatterns,
  usePatternMaking,
  type SharedPattern,
} from '@/entities/pattern'
import { pieceKey, readSharedSong, useSongsRepository, type SharedSong } from '@/entities/piece'
import type { NetFailure } from '@/shared/api/network'
import type { PublicEntry, PublicRating } from '@/shared/api/public-library'
import { localText } from '@/shared/i18n'
import { dateSaid } from '@/shared/lib'
import { LAPTOP, useMediaQuery, useKeyName, useLocale } from '@piano/ui/lib'
import { useAccount } from '@/shared/lib/account'
import { usePublicLibrary } from '@/shared/lib/public-library'
import { ButtonLink, BackButton, ScreenHeader, StatusMessage } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { SongPreview } from '@/widgets/score-view'
import { ReportDialog, useAuthorName } from '@/widgets/collection'
import { About, Byline, Facts, ReadingItem } from './PublicItemParts'
import { RateStars } from './RateStars'

type Reading =
  | { readonly kind: 'reading' }
  | { readonly kind: 'gone' }
  | { readonly kind: 'failed'; readonly reason: NetFailure }
  | { readonly kind: 'song'; readonly entry: PublicEntry; readonly song: SharedSong }
  | { readonly kind: 'pattern'; readonly entry: PublicEntry; readonly pattern: SharedPattern }

function useItem(itemId: string) {
  const library = usePublicLibrary()
  const [reading, setReading] = useState<Reading>({ kind: 'reading' })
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
        const pattern = readSharedPattern(found.body)
        return setReading(
          pattern ? { kind: 'pattern', entry: found.entry, pattern } : { kind: 'gone' },
        )
      }
      const song = readSharedSong(found.body)
      setReading(song ? { kind: 'song', entry: found.entry, song } : { kind: 'gone' })
    })
    return () => {
      current = false
    }
  }, [library, itemId])
  const rated = (rating: PublicRating) =>
    setReading((now) =>
      now.kind === 'song' || now.kind === 'pattern'
        ? { ...now, entry: { ...now.entry, rating } }
        : now,
    )
  return { reading, rated }
}

export function PublicSongPage() {
  const { t } = useTranslation(['songs', 'common'])
  const { itemId } = useParams({ from: '/shell/songs/public/$itemId' })
  const library = usePublicLibrary()
  const { account } = useAccount()
  const songs = useSongsRepository()
  const making = usePatternMaking()
  const locale = useLocale()
  const navigate = useNavigate()
  const { t: tm, i18n } = useTranslation(['music', 'piece'])
  const keyName = useKeyName()
  const laptop = useMediaQuery(LAPTOP)
  const keyLabel = tm('music:key.label')
  const timeLabel = tm('piece:time')
  const { reading, rated } = useItem(itemId)
  const [reporting, setReporting] = useState(false)
  const author = useAuthorName(
    reading.kind === 'song' || reading.kind === 'pattern' ? reading.entry : { authorName: '' },
  )
  const copied = useSyncExternalStore(songs.subscribe, () => songs.making?.copiedFrom(itemId))
  const editable = useEditablePatterns()
  const keptPattern =
    reading.kind === 'pattern'
      ? editable.find(
          (pattern) => pattern.rh === reading.pattern.rh && pattern.lh === reading.pattern.lh,
        )?.id
      : undefined
  const add = () => {
    if (reading.kind === 'song' && !copied)
      songs.making?.add(reading.song, { author, publicId: itemId })
    else if (reading.kind === 'pattern' && !keptPattern && !making?.create(reading.pattern)) return
    if (account) void library.save(itemId)
  }
  const open = () => {
    if (copied) void navigate({ to: '/songs/$pieceId', params: { pieceId: copied } })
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
        : t('common:nav.explore')
  if (reading.kind !== 'song' && reading.kind !== 'pattern')
    return (
      <div className="flex flex-col gap-5">
        <ScreenHeader title={title} back={<BackButton />} />
        {reading.kind === 'reading' ? (
          <ReadingItem label={t('shared.reading')} />
        ) : (
          <StatusMessage
            kind={
              reading.kind === 'gone'
                ? 'missing'
                : reading.reason === 'offline'
                  ? 'offline'
                  : 'failed'
            }
            title={
              reading.kind === 'gone'
                ? t('public.gone')
                : reading.reason === 'offline'
                  ? t('explore.offline')
                  : t('explore.failed')
            }
            {...(reading.kind === 'failed'
              ? {
                  description: t(
                    reading.reason === 'offline' ? 'explore.offlineLine' : 'explore.failedLine',
                  ),
                }
              : {})}
            action={
              reading.kind === 'failed' && reading.reason === 'offline' ? (
                <ButtonLink
                  size="lg"
                  variant="outline"
                  render={<Link to="/songs" search={{ view: 'library' }} />}
                >
                  {t('explore.views.library')}
                </ButtonLink>
              ) : (
                <ButtonLink
                  size="lg"
                  variant="outline"
                  render={<Link to="/songs" search={{ view: 'explore' }} />}
                >
                  {t('common:nav.explore')}
                </ButtonLink>
              )
            }
          />
        )}
      </div>
    )
  const { entry } = reading
  const owned = reading.kind === 'song' ? copied : keptPattern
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
          {
            name: t('public.rightHand'),
            value: localText(figureBook().rh.get(reading.pattern.rh).name, locale),
          },
          {
            name: t('public.leftHand'),
            value: localText(figureBook().lh.get(reading.pattern.lh).name, locale),
          },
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
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
        {owned ? t('explore.yours') : t('explore.notYours')}
      </p>
      <Button size="lg" onClick={owned ? open : add}>
        {owned ? (
          <FolderOpen aria-hidden data-icon="inline-start" />
        ) : (
          <Plus aria-hidden data-icon="inline-start" />
        )}
        {owned ? t('explore.open') : t('explore.add')}
      </Button>
    </>
  )
  const rule = <hr className="border-border" />
  const about = (
    <>
      <RateStars itemId={itemId} rating={entry.rating} onRated={rated} />
      <About entry={entry} />
      <div className="flex flex-col gap-4">
        <Facts facts={facts} tags={entry.meta.tags ?? []} />
      </div>
    </>
  )
  const report = (
    <button
      type="button"
      onClick={() => setReporting(true)}
      className="flex h-11 items-center gap-2.5 self-start rounded-control px-1 text-subhead font-semibold text-muted-foreground hover:text-foreground"
    >
      <Flag aria-hidden className="size-5" />
      {t(reading.kind === 'song' ? 'public.reportSong' : 'public.reportPattern')}
    </button>
  )
  const music = reading.kind === 'song' ? <SongPreview song={reading.song} /> : null
  return (
    <div className="flex flex-col gap-5 pb-8">
      <ScreenHeader title={title} back={<BackButton />} />
      {laptop ? (
        <div className="grid grid-cols-[18.75rem_minmax(0,1fr)] items-start gap-12">
          <aside className="flex flex-col gap-5">
            {head}
            {rule}
            {about}
            {rule}
            {report}
          </aside>
          <div className="min-w-0">{music}</div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {head}
          {music}
          {rule}
          {about}
          {rule}
          {report}
        </div>
      )}
      <ReportDialog itemId={itemId} open={reporting} onOpenChange={setReporting} />
    </div>
  )
}
