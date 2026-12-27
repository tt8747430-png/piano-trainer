import { Link } from '@tanstack/react-router'
import { MoreHorizontal } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { PublicEntry } from '@/shared/api/public-library'
import { useKeyName } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { unbroken } from '@/shared/lib'
import { parseKey } from '@/shared/lib/music'
import { Avatar } from '@piano/ui'
import { useAuthorName } from '../model/use-author-name'
import { PublicCover } from '@/features/share'
import { ReportDialog } from './ReportDialog'
import { SavesCount } from './SavesCount'

const TYPE_BADGE = {
  original: 'bg-paint-sky text-on-paint-sky',
  arrangement: 'bg-paint-lilac text-on-paint-lilac',
} as const

export const EXPLORE_COLUMNS =
  'grid grid-cols-[minmax(12.5rem,2.2fr)_minmax(0,1.2fr)_7rem_minmax(9rem,1.2fr)_3.5rem_2.75rem] items-center gap-4 pr-2 pl-3'

export function ExploreFeedCard({ entry, table = false }: { entry: PublicEntry; table?: boolean }) {
  const { t } = useTranslation('songs')
  const author = useAuthorName(entry)
  const keyName = useKeyName()
  const key = entry.meta.key ? parseKey(entry.meta.key) : null
  const [reporting, setReporting] = useState(false)
  const type = entry.meta.type === 'other' ? undefined : entry.meta.type
  const what = [
    entry.meta.composer,
    type ? t(`public.types.${type}`) : key ? keyName(key) : undefined,
  ]
    .filter(Boolean)
    .join(' · ')
  const saves = <SavesCount count={entry.saves} />
  const more = (
    <>
      <button
        type="button"
        aria-label={t('explore.report', { title: entry.title })}
        title={t('public.report')}
        onClick={() => setReporting(true)}
        className="grid size-11 shrink-0 place-items-center rounded-pill text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted"
      >
        <MoreHorizontal aria-hidden className="size-5" />
      </button>
      <ReportDialog itemId={entry.id} open={reporting} onOpenChange={setReporting} />
    </>
  )
  const link = (className: string, children: ReactNode) => (
    <Link
      to="/songs/public/$itemId"
      params={{ itemId: entry.id }}
      className={cn('flex min-w-0 items-center text-foreground', className)}
    >
      {children}
    </Link>
  )
  if (table)
    return (
      <div
        role="row"
        className={`${EXPLORE_COLUMNS} relative min-h-15 border-b border-border hover:bg-muted/60`}
      >
        <span role="cell" className="min-w-0">
          {link(
            'gap-3.5 rounded-control after:absolute after:inset-0',
            <>
              <PublicCover entry={entry} tile cell className="w-10 shrink-0 rounded-thumb" />
              <span className="line-clamp-2 text-subhead/[1.3] font-semibold wrap-break-word">
                {unbroken(entry.title)}
              </span>
            </>,
          )}
        </span>
        <span role="cell" className="truncate text-subhead text-muted-foreground">
          {[entry.meta.composer, key ? keyName(key) : undefined].filter(Boolean).join(' · ') || '—'}
        </span>
        <span role="cell">
          {type ? (
            <span
              className={cn(
                'inline-flex h-7 items-center rounded-tile px-2.5 text-footnote font-semibold',
                TYPE_BADGE[type],
              )}
            >
              {t(`public.types.${type}`)}
            </span>
          ) : (
            <span className="text-subhead text-muted-foreground">—</span>
          )}
        </span>
        <span
          role="cell"
          className="flex min-w-0 items-center gap-2 text-subhead text-muted-foreground"
        >
          <Avatar name={entry.authorName || null} picture={entry.authorAvatar} size="feed" />
          <span className="line-clamp-2 min-w-0 leading-snug wrap-break-word">{author}</span>
        </span>
        <span role="cell" className="flex items-center gap-1.5 text-subhead text-muted-foreground">
          {saves}
        </span>
        <span role="cell" className="relative flex justify-end">
          {more}
        </span>
      </div>
    )
  return (
    <li className="flex min-w-0 items-center gap-1 pr-1">
      {link(
        'min-h-20 flex-1 gap-4 py-3 pl-3 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted/60',
        <>
          <PublicCover
            entry={entry}
            tile
            className="w-14 shrink-0 rounded-control large-text:hidden"
          />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="line-clamp-2 large-text:line-clamp-4 text-base leading-tight font-semibold text-pretty wrap-break-word hyphens-long-words">
              {entry.title}
            </span>
            <span className="truncate text-sm text-muted-foreground large-text:whitespace-normal">
              {what}
            </span>
            <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-footnote text-muted-foreground large-text:flex-wrap">
              <Avatar name={entry.authorName || null} picture={entry.authorAvatar} size="feed" />
              <span className="min-w-0 truncate large-text:flex-1 large-text:whitespace-normal">
                {author}
              </span>
              <span aria-hidden className="large-text:hidden">
                ·
              </span>
              <span className="contents large-text:block large-text:basis-full">{saves}</span>
            </span>
          </span>
        </>,
      )}
      {more}
    </li>
  )
}
