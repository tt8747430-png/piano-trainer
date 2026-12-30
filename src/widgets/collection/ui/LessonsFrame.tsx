import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'

const WITH_COVER = {
  header:
    'lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-[17.5rem_minmax(0,1fr)_20rem] xl:grid-rows-1',
  about: 'lg:col-start-2 lg:row-span-2 lg:row-start-1 xl:row-span-1',
  progress: 'lg:col-start-1 lg:row-start-2 xl:col-start-3 xl:row-start-1 xl:self-end',
} as const

const WITHOUT_COVER = {
  header: 'lg:grid-cols-[minmax(0,1fr)_20rem]',
  about: 'lg:only:col-span-2',
  progress: 'lg:self-end',
} as const

export function LessonsFrame({
  cover,
  about,
  progress,
  children,
}: {
  cover?: ReactNode
  about: ReactNode
  progress?: ReactNode
  children: ReactNode
}) {
  const place = cover ? WITH_COVER : WITHOUT_COVER
  return (
    <div className="mt-1 flex flex-col gap-8 lg:mt-2">
      <header className={cn('grid gap-4 *:min-w-0 lg:gap-x-8', place.header)}>
        {cover ? <div>{cover}</div> : null}
        <div className={cn('flex flex-col gap-2', place.about)}>{about}</div>
        {progress ? (
          <div className={cn('flex flex-col gap-4', place.progress)}>{progress}</div>
        ) : null}
      </header>
      {children}
    </div>
  )
}
