import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'

export type PublishStanding = 'unpublished' | 'published' | 'changed'

export function StandingLine({ standing }: { standing: PublishStanding }) {
  const { t } = useTranslation('editor')
  return (
    <p
      className={cn(
        'flex items-center gap-2 px-1 font-semibold',
        standing === 'published' ? 'text-link' : 'text-foreground',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-2.5 shrink-0 rounded-full',
          standing === 'published'
            ? 'bg-link'
            : standing === 'changed'
              ? 'bg-tint-orange'
              : 'bg-muted-foreground',
        )}
      />
      {t(`publishPage.standing.${standing}`)}
    </p>
  )
}
