import { useRouterState } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { Group, Skeleton } from '@piano/ui'

export type PendingShape =
  | 'rows'
  | 'song'
  | 'course'
  | 'tempo'
  | 'text'
  | 'lesson'
  | 'score'
  | 'player'
  | 'chart'
  | 'run'
  | 'keys'
  | 'stage'

const OPENING_PAGES: readonly string[] = ['/', '/songs', '/practice', '/profile', '/search']

const TEXT = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'] as const

export function RoutePending() {
  const { t } = useTranslation('common')
  const { shape, inner } = useRouterState({
    select: ({ matches, location }) => ({
      shape: matches.at(-1)?.staticData.pending ?? 'rows',
      inner: !OPENING_PAGES.includes(location.pathname),
    }),
    structuralSharing: true,
  })
  if (shape === 'player' || shape === 'chart') return <PlayerShape sheet={shape === 'player'} />
  return (
    <div
      data-slot="route-pending"
      className="shown-late flex flex-col gap-4 [&:not(main_*)]:px-(--gutter) [&:not(main_*)]:pt-safe lg:[&:not(main_*)]:pr-action-bar lg:[&:not(main_*)]:pl-sidebar"
    >
      <div
        aria-hidden
        className={cn(
          'flex min-h-15 items-center lg:min-h-14',
          inner && '-ms-1 gap-2 lg:gap-0 lg:in-[main]:-mt-4',
        )}
      >
        {inner ? <Skeleton className="m-1 size-9 shrink-0 rounded-control" /> : null}
        <Skeleton className={inner ? 'h-5 w-40 rounded-control' : 'h-8 w-36 rounded-control'} />
      </div>
      {shape === 'rows' ? (
        <Group loading={t('loading')} loadingRows={5} />
      ) : (
        <div role="status" aria-label={t('loading')}>
          {shape === 'text' || shape === 'lesson' ? (
            <TextShape column={shape === 'lesson'} />
          ) : shape === 'song' ? (
            <SongShape />
          ) : shape === 'course' ? (
            <CourseShape />
          ) : shape === 'tempo' ? (
            <TempoShape />
          ) : shape === 'run' ? (
            <RunShape />
          ) : shape === 'keys' || shape === 'stage' ? (
            <KeysShape tall={shape === 'stage'} />
          ) : (
            <SheetShape tall />
          )}
        </div>
      )}
    </div>
  )
}

function TextShape({ column = false }: { column?: boolean }) {
  return (
    <div className={cn('flex flex-col gap-4', column && 'mx-auto w-full max-w-190 lg:pt-6')}>
      <Skeleton className="h-7 w-3/5 rounded-control" />
      {TEXT.map((width, line) => (
        <Skeleton key={line} className={`h-4 rounded-full ${width}`} />
      ))}
      <Skeleton className="mt-2 h-40 w-full rounded-card" />
    </div>
  )
}

function PlayerShape({ sheet }: { sheet: boolean }) {
  const { t } = useTranslation('common')
  return (
    <div
      data-player-bar
      data-slot="route-pending"
      role="status"
      aria-label={t('loading')}
      className="shown-late flex min-h-0 flex-1 flex-col"
    >
      <div className="h-[calc(4rem+env(safe-area-inset-top))] shrink-0 bg-card line-b lg:h-16 lg:bg-inverse" />
      <div className="flex min-h-0 flex-1">
        <div className="w-rail shrink-0 line-e max-lg:hidden" />
        <div className="min-w-0 flex-1 overflow-hidden px-2 pt-1 lg:px-10 lg:pt-11">
          {sheet ? <SheetShape tall /> : null}
        </div>
      </div>
    </div>
  )
}

function RunShape() {
  return (
    <>
      <div className="flex flex-col gap-12 pt-15 lg:pt-12">
        <Skeleton className="h-30 w-full rounded-inner lg:h-45" />
        <Skeleton className="h-30 w-full rounded-inner lg:h-45" />
      </div>
      <Skeleton className="fixed inset-x-0 bottom-0 h-28 rounded-none lg:left-sidebar lg:h-42.5 lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0" />
    </>
  )
}

function KeysShape({ tall = false }: { tall?: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton
        className={`-mx-gutter rounded-none landscape-phone:hidden ${tall ? 'h-55 lg:h-71.5' : 'h-37.5 max-h-(--keys-most) lg:h-45'}`}
      />
      <Skeleton className="h-10 w-2/5 rounded-control lg:w-1/4" />
      <Skeleton className="h-48 w-full rounded-card" />
    </div>
  )
}

function SongShape() {
  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,23.75rem)_minmax(0,1fr)] lg:items-end lg:gap-8">
      <SheetShape />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-9 w-3/5 rounded-control" />
        <Skeleton className="h-4 w-2/5 rounded-full" />
        <Skeleton className="h-12 w-full rounded-control" />
      </div>
    </div>
  )
}

function SheetShape({ tall = false }: { tall?: boolean }) {
  return (
    <div className={`flex flex-col gap-10 card px-4 pt-8 ${tall ? 'h-[70dvh]' : 'h-112'}`}>
      <Skeleton className="mx-auto h-6 w-3/5 rounded-full" />
      <Skeleton className="h-16 w-full rounded-inner" />
      <Skeleton className="h-16 w-full rounded-inner" />
      {tall ? <Skeleton className="h-16 w-full rounded-inner" /> : null}
    </div>
  )
}

function CourseShape() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[22.5rem_minmax(0,1fr)] lg:gap-10">
        <Skeleton className="h-33 w-full rounded-card lg:h-64" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-3/5 rounded-control" />
          {TEXT.slice(0, 3).map((width) => (
            <Skeleton key={width} className={`h-4 rounded-full ${width}`} />
          ))}
          <Skeleton className="mt-auto h-12 w-full rounded-control" />
        </div>
      </div>
      <div className="grid gap-x-6 gap-y-6 lg:grid-cols-2">
        {TEXT.map((_, row) => (
          <div key={row} className="flex items-center gap-4">
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-1/2 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

function TempoShape() {
  return (
    <div className="mx-auto flex w-full max-w-190 flex-col gap-5">
      <Skeleton className="mx-auto mt-6 h-21 w-32 rounded-card lg:h-38 lg:w-53" />
      <Skeleton className="my-2.5 h-2 w-full rounded-full" />
      <div className="flex h-27.5 gap-2 lg:h-28">
        {[1, 2, 3, 4].map((beat) => (
          <Skeleton key={beat} className="flex-1 rounded-card" />
        ))}
      </div>
      <Skeleton className="h-90 w-full rounded-card" />
    </div>
  )
}
