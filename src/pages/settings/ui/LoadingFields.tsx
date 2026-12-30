import { useTranslation } from 'react-i18next'
import { Skeleton } from '@piano/ui'

export interface FormShape {
  readonly fields: number
  readonly picture?: boolean
  readonly row?: boolean
}

export function LoadingFields({ fields, picture = false, row = false }: FormShape) {
  const { t } = useTranslation('common')
  return (
    <div role="status" aria-label={t('loading')} className="shown-late flex flex-col gap-5">
      {picture ? (
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-18" />
          <Skeleton shape="control" className="h-11 w-36" />
        </div>
      ) : null}
      {row ? <Skeleton shape="card" className="h-12 w-full" /> : null}
      {Array.from({ length: fields }, (_, field) => (
        <div key={field} className="flex flex-col gap-2">
          <span className="flex h-5 items-center">
            <Skeleton className="h-3 w-24" />
          </span>
          <Skeleton shape="control" className="h-11 w-full" />
        </div>
      ))}
    </div>
  )
}
