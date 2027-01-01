import { Group, Skeleton } from '@piano/ui'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'

export function SharedPlaylistShape() {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  return (
    <div className="flex flex-col gap-12">
      <div className="flex items-center gap-4">
        <Skeleton shape="card" className="size-24 shrink-0 lg:size-40" />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Skeleton className="h-4 w-3/5 max-w-64" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <Group surface={laptop ? 'bare' : undefined} loading={t('loading')} loadingRows={3} />
    </div>
  )
}
