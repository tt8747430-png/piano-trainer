import { Bookmark } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { PublicEntry } from '@/shared/api/public-library'
import { Avatar, Badge, Skeleton } from '@piano/ui'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useAuthorName } from '@/widgets/collection'
import { SongPreview } from '@/widgets/score-view'

export function Byline({ entry }: { entry: PublicEntry }) {
  const { t } = useTranslation('songs')
  const author = useAuthorName(entry)
  return (
    <div className="flex items-center gap-3">
      <Avatar name={entry.authorName || null} picture={entry.authorAvatar} size="byline" />
      <span className="flex min-w-0 flex-col">
        <span className="text-sm text-muted-foreground">{t('explore.sharedBy')}</span>
        <span className="truncate font-semibold large-text:wrap-break-word large-text:whitespace-normal">
          {author}
        </span>
      </span>
      <span className="ml-auto flex shrink-0">
        <Badge icon={Bookmark} label={t('explore.saves', { count: entry.saves })}>
          {entry.saves}
        </Badge>
      </span>
    </div>
  )
}

export function About({ entry }: { entry: PublicEntry }) {
  const { t } = useTranslation('songs')
  const publicAboutId = useId()
  const text = entry.meta.description
  if (!text) return null
  return (
    <section aria-labelledby={publicAboutId} className="flex flex-col gap-1.5">
      <h2 id={publicAboutId} className="font-sans text-sm font-semibold text-muted-foreground">
        {t(entry.kind === 'pattern' ? 'explore.aboutPattern' : 'explore.aboutSong')}
      </h2>
      <p className="text-pretty whitespace-pre-line">{text}</p>
    </section>
  )
}

export function ItemFrame({
  head,
  music,
  about,
}: {
  head: ReactNode
  music: ReactNode
  about?: ReactNode
}) {
  const laptop = useMediaQuery(LAPTOP)
  return laptop ? (
    <div className="grid grid-cols-[18.75rem_minmax(0,1fr)] items-start gap-12">
      <aside className="flex flex-col gap-5">
        {head}
        {about}
      </aside>
      <div className="min-w-0">{music}</div>
    </div>
  ) : (
    <div className="flex flex-col gap-4">
      {head}
      {music}
      {about}
    </div>
  )
}

export function ReadingItem({ label }: { label: string }) {
  return (
    <div aria-busy>
      <p role="status" className="sr-only">
        {label}
      </p>
      <ItemFrame
        head={
          <>
            <div aria-hidden className="flex items-center gap-3">
              <Skeleton className="size-11 rounded-full" />
              <span className="flex flex-col gap-2">
                <Skeleton className="h-3 w-16 rounded-full" />
                <Skeleton className="h-4 w-36 rounded-full" />
              </span>
            </div>
            <span aria-hidden className="flex h-5 items-center">
              <Skeleton className="h-3.5 w-44 rounded-full" />
            </span>
            <Skeleton className="h-12 rounded-control" />
          </>
        }
        music={<SongPreview song={undefined} />}
      />
    </div>
  )
}

export function Facts({
  facts,
  tags,
}: {
  facts: readonly { name: string; value: string; phoneOnly?: boolean }[]
  tags: readonly string[]
}) {
  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-sm">
        {facts.map((fact) => (
          <div key={fact.name} className={fact.phoneOnly ? 'contents sm:hidden' : 'contents'}>
            <dt className="text-muted-foreground">{fact.name}</dt>
            <dd className="font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {tags.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li
              key={tag}
              className="flex h-8 items-center rounded-control bg-muted px-3 text-sm font-semibold"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  )
}
