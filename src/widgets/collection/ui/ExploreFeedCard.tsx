import { Link } from '@tanstack/react-router'
import { Bookmark, MoreHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PublicEntry } from '@/shared/api/public-library'
import { titled } from '@/shared/lib'
import { useKeyName, unbroken } from '@piano/ui/lib'
import { parseKey } from '@piano/music'
import { Avatar, Badge, Button } from '@piano/ui'
import { PublicCover, PublicEntryRow, useAuthorName } from '@/features/share'
import { ReportDialog } from './ReportDialog'

const TYPE_TONE = { original: 'sky', arrangement: 'violet' } as const

export const EXPLORE_COLUMNS =
  'grid grid-cols-[minmax(10rem,2fr)_minmax(8rem,1.2fr)_minmax(8rem,1.2fr)_5.5rem_2.75rem] @max-4xl/explore:[&>:nth-child(3)]:hidden @4xl/explore:grid-cols-[minmax(12.5rem,2.2fr)_minmax(0,1.2fr)_7rem_minmax(9rem,1.2fr)_5.5rem_2.75rem] items-center gap-4 pr-2 pl-3'

export function ExploreFeedCard({ entry, table = false }: { entry: PublicEntry; table?: boolean }) {
  const { t } = useTranslation('songs')
  const author = useAuthorName(entry)
  const keyName = useKeyName()
  const key = entry.meta.key ? parseKey(entry.meta.key) : null
  const [reporting, setReporting] = useState(false)
  const type = entry.meta.type === 'other' ? undefined : entry.meta.type
  const more = (
    <>
      <Button
        tone="ghost"
        icon={MoreHorizontal}
        label={t('explore.report', { title: entry.title })}
        title={t('public.report')}
        onClick={() => setReporting(true)}
        className="text-muted-foreground"
      />
      <ReportDialog itemId={entry.id} open={reporting} onOpenChange={setReporting} />
    </>
  )
  if (table)
    return (
      <div
        role="row"
        className={`${EXPLORE_COLUMNS} relative min-h-15 border-b border-border reacts`}
      >
        <span role="cell" className="min-w-0">
          <Link
            to="/songs/public/$itemId"
            params={{ itemId: entry.id }}
            state={titled(entry.title)}
            className="flex min-w-0 items-center gap-3.5 rounded-control text-foreground after:absolute after:inset-0"
          >
            <PublicCover entry={entry} size="row" />
            <span className="line-clamp-2 text-sm/[1.3] font-semibold wrap-break-word">
              {unbroken(entry.title)}
            </span>
          </Link>
        </span>
        <span role="cell" className="truncate text-sm text-muted-foreground">
          {[entry.meta.composer, key ? keyName(key) : undefined].filter(Boolean).join(' · ') || '—'}
        </span>
        <span role="cell">
          {type ? (
            <Badge tone={TYPE_TONE[type]}>{t(`public.types.${type}`)}</Badge>
          ) : (
            <span className="text-sm text-muted-foreground">—</span>
          )}
        </span>
        <span role="cell" className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
          <Avatar name={entry.authorName || null} picture={entry.authorAvatar} size="small" />
          <span className="line-clamp-2 min-w-0 leading-snug wrap-break-word">{author}</span>
        </span>
        <span role="cell" className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Badge icon={Bookmark} label={t('explore.saves', { count: entry.saves })}>
            {entry.saves}
          </Badge>
        </span>
        <span role="cell" className="relative flex justify-end">
          {more}
        </span>
      </div>
    )
  return (
    <li className="min-w-0">
      <PublicEntryRow
        entry={entry}
        controls={more}
        link={
          <Link
            to="/songs/public/$itemId"
            params={{ itemId: entry.id }}
            state={titled(entry.title)}
          />
        }
      />
    </li>
  )
}
