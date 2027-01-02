import { Bookmark } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFigureNames } from '@/entities/pattern'
import type { PublicEntryFace } from '@/shared/api/public-library'
import { parseKey } from '@piano/music'
import { Avatar, Badge, Row } from '@piano/ui'
import { useKeyName } from '@piano/ui/lib'
import { useAuthorName } from '../model/use-author-name'
import { PublicCover } from './PublicCover'

export function PublicEntryRow({
  entry,
  link,
  controls,
}: {
  entry: PublicEntryFace
  link?: ReactElement
  controls?: ReactNode
}) {
  const { t } = useTranslation('songs')
  const author = useAuthorName(entry)
  const keyName = useKeyName()
  const key = entry.meta.key ? parseKey(entry.meta.key) : null
  const { rh } = useFigureNames()(entry.meta)
  const type = entry.meta.type === 'other' ? undefined : entry.meta.type
  const what = [
    type ? t(`public.types.${type}`) : key ? keyName(key) : undefined,
    entry.meta.composer,
    rh,
  ]
    .filter(Boolean)
    .join(' · ')
  const row = {
    size: 'place',
    title: entry.title,
    detail: what || undefined,
    lead: <PublicCover entry={entry} size="card" />,
    controls,
    children: (
      <span className="mt-1 flex min-w-0 items-center gap-2 text-sm text-muted-foreground narrow-phone:flex-wrap large-text:flex-wrap">
        <Avatar name={entry.authorName || null} picture={entry.authorAvatar} size="small" />
        <span className="min-w-0 truncate narrow-phone:flex-1 narrow-phone:whitespace-normal large-text:flex-1 large-text:whitespace-normal">
          {author}
        </span>
        <span aria-hidden className="narrow-phone:hidden large-text:hidden">
          ·
        </span>
        <span className="contents narrow-phone:block narrow-phone:basis-full large-text:block large-text:basis-full">
          <Badge icon={Bookmark} label={t('explore.saves', { count: entry.saves })}>
            {entry.saves}
          </Badge>
        </span>
      </span>
    ),
  } as const
  return link ? (
    <Row as="link" opens={false} render={link} {...row} />
  ) : (
    <Row as="static" {...row} />
  )
}
