import { lastPart } from '@/shared/lib'
import { useRouter, useRouterState } from '@tanstack/react-router'
import { use } from 'react'
import { useTranslation } from 'react-i18next'
import { useStore } from 'zustand'
import {
  cn,
  LAPTOP,
  ROOMY,
  TABLET,
  TWO_PANELS,
  useMediaQuery,
  useStatusBar,
  WIDE,
} from '@piano/ui/lib'
import {
  Group,
  PanelMemoryContext,
  RAIL_PANEL,
  Skeleton,
  usePanelHidden,
  usePanelRoom,
  sizedBy,
} from '@piano/ui'
import {
  EDITOR_KEYS_PANEL,
  NOTATIONS_PANEL,
  notationsStartOpen,
  NOTES_PANEL,
  notesStepAside,
  selectPropertiesPlace,
} from '@/entities/views'
import { selectScoreView, useSettings } from '@/entities/settings'
import { useDrawnPiano, useFoldKeys } from '@/features/playback'
import { SharedPlaylistShape } from '@/features/share'
import { drillsOf } from '@/features/trainer'
import { useLoadingKeysPx } from '@/pages/player'

export type PendingShape =
  | 'rows'
  | 'library'
  | 'terms'
  | 'songs'
  | 'all-songs'
  | 'playlist'
  | 'shared-playlist'
  | 'group'
  | 'profile'
  | 'learn'
  | 'explore'
  | 'practice'
  | 'courses'
  | 'trainer'
  | 'song'
  | 'course'
  | 'level'
  | 'tempo'
  | 'text'
  | 'form'
  | 'lesson'
  | 'lesson-editor'
  | 'score'
  | 'player'
  | 'chart'
  | 'run'
  | 'keys'
  | 'high-keys'
  | 'column'
  | 'docs'
  | 'docs-page'

const OPENING_PAGES: readonly string[] = ['/', '/songs', '/practice', '/profile', '/search']

const TITLED_ON_THE_PAGE: readonly PendingShape[] = [
  'song',
  'course',
  'level',
  'lesson',
  'lesson-editor',
]

const CHIPS = ['w-14', 'w-26', 'w-23', 'w-26', 'w-23', 'w-22'] as const

const GROUPS = { practice: [5, 2], courses: [4, 2, 6] } as const

const FLAT_KEYS = 'h-37.5 max-h-(--keys-most) lg:h-45'

const TEXT = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'] as const

export function RoutePending() {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  const { shape, opening } = useRouterState({
    select: ({ matches, location }) => ({
      shape:
        'view' in location.search && location.search.view === 'explore'
          ? 'explore'
          : (matches.at(-1)?.staticData.pending ?? 'rows'),
      opening: OPENING_PAGES.includes(location.pathname),
    }),
    structuralSharing: true,
  })
  const inner = shape === 'explore' ? !laptop : !opening
  if (shape === 'player' || shape === 'chart') return <PlayerShape sheet={shape === 'player'} />
  if (shape === 'form') return <FormShape />
  if (shape === 'docs' || shape === 'docs-page') return <DocsShape page={shape === 'docs-page'} />
  return (
    <div
      data-slot="route-pending"
      {...sizedBy('sidebar', 'side')}
      role="status"
      aria-label={t('loading')}
      className={cn(
        'shown-late flex flex-col gap-4 [&:not(main_*)]:px-(--gutter) [&:not(main_*)]:pt-safe lg:[&:not(main_*)]:pr-page-toolbar lg:[&:not(main_*)]:pl-sidebar',
        (shape === 'column' || shape === 'trainer') && 'page-column',
      )}
    >
      <div aria-hidden className="contents">
        <div
          className={cn('flex min-h-15 items-center lg:min-h-14', inner && '-ms-1 gap-2 lg:gap-0')}
        >
          {inner ? <Skeleton shape="control" className="m-1 size-9 shrink-0" /> : null}
          {TITLED_ON_THE_PAGE.includes(shape) ? null : (
            <Skeleton shape="control" className={inner ? 'h-5 w-40' : 'h-8 w-36'} />
          )}
        </div>
        {shape === 'rows' || shape === 'column' ? (
          <Group loading={t('loading')} loadingRows={5} />
        ) : shape === 'songs' || shape === 'all-songs' || shape === 'playlist' ? (
          <SongsShape of={shape} />
        ) : shape === 'shared-playlist' ? (
          <div className="pt-2">
            <SharedPlaylistShape />
          </div>
        ) : shape === 'group' ? (
          <GroupShape />
        ) : shape === 'profile' ? (
          <ProfileShape />
        ) : shape === 'learn' ? (
          <LearnShape />
        ) : shape === 'explore' ? (
          <ExploreShape />
        ) : shape === 'practice' || shape === 'courses' ? (
          <GroupsShape of={shape} />
        ) : shape === 'library' || shape === 'terms' ? (
          <LibraryShape terms={shape === 'terms'} />
        ) : shape === 'course' || shape === 'level' ? (
          <LessonsShape cover={shape === 'course'} />
        ) : (
          <div>
            {shape === 'text' || shape === 'lesson' ? (
              <TextShape column={shape === 'lesson'} />
            ) : shape === 'lesson-editor' ? (
              <LessonEditorShape />
            ) : shape === 'song' ? (
              <SongShape />
            ) : shape === 'tempo' ? (
              <TempoShape />
            ) : shape === 'trainer' ? (
              <TrainerShape />
            ) : shape === 'run' ? (
              <RunShape />
            ) : shape === 'keys' || shape === 'high-keys' ? (
              <KeysShape high={shape === 'high-keys'} />
            ) : (
              <SheetShape tall />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function TextShape({ column = false }: { column?: boolean }) {
  return (
    <div className={cn('flex flex-col gap-4', column && 'mx-auto w-full max-w-190 lg:pt-6')}>
      <Skeleton shape="control" className="h-7 w-3/5" />
      {TEXT.map((width, line) => (
        <Skeleton key={line} className={`h-4 ${width}`} />
      ))}
      <Skeleton shape="card" className="mt-2 h-40 w-full" />
    </div>
  )
}

function FormShape() {
  const { t } = useTranslation('common')
  return (
    <div
      data-slot="route-pending"
      role="status"
      aria-label={t('loading')}
      className="grid h-full lg:grid-cols-2"
    >
      <div className="bg-inverse max-lg:hidden" />
      <div className="px-gutter">
        <div className="shown-late mx-auto flex min-h-full w-full max-w-100 flex-col justify-center gap-6 pt-20 pb-12 lg:py-12">
          <Skeleton shape="control" className="h-10 w-3/5" />
          {[0, 1].map((field) => (
            <div key={field} className="flex flex-col gap-2">
              <span className="flex h-5 items-center">
                <Skeleton className="h-3 w-24" />
              </span>
              <Skeleton shape="control" className="h-11 w-full" />
            </div>
          ))}
          <Skeleton shape="control" className="h-12 w-full" />
        </div>
      </div>
    </div>
  )
}

function LessonEditorShape() {
  return (
    <>
      <div className="-mx-gutter -mt-4 mb-2 line-b px-[calc(var(--gutter)-0.75rem)] pb-2 max-lg:hidden">
        <div className="flex h-11 items-center gap-8 px-3">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
        </div>
        <Skeleton shape="control" className="h-12 w-full rounded-card" />
      </div>
      <TextShape column />
    </>
  )
}

const RAILS = { play: 'player-panels', edit: 'score-settings', practice: 'chord-player-panels' }

function PlayerShape({ sheet }: { sheet: boolean }) {
  const { folded } = useFoldKeys()
  const { keys } = useSettings(selectScoreView)
  const keysPx = useLoadingKeysPx()
  const editorKeysPx = usePanelRoom(EDITOR_KEYS_PANEL)
  useStatusBar(useMediaQuery(LAPTOP) ? null : 'bar')
  const { t } = useTranslation('common')
  const place = useRouterState({
    select: ({ location }) => {
      const [, area, , ...deeper] = location.pathname.split('/')
      if (area === 'practice') return area
      if (area === 'lessons') return 'edit'
      return deeper.length === 0 && (area === 'play' || area === 'edit') ? area : null
    },
  })
  const editing = place === 'edit'
  return (
    <div
      data-player-bar
      data-slot="route-pending"
      role="status"
      aria-label={t('loading')}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="h-[calc(4rem+env(safe-area-inset-top))] shrink-0 bg-inverse lg:h-16" />
      {editing ? <div className="h-14 shrink-0 line-b" /> : null}
      <div className="flex min-h-0 flex-1">
        {place ? (
          <RailShape rail={RAILS[place]} opens={!editing} />
        ) : (
          <div className="w-rail shrink-0 line-e max-lg:hidden" />
        )}
        {editing ? <NotesShape /> : null}
        {sheet ? (
          <div className="flex min-w-0 flex-1 flex-col bg-muted">
            <div className="h-11 shrink-0" />
            <div
              className={cn(
                'min-h-0 flex-1 overflow-hidden px-2 pt-1 lg:px-4',
                editing ? 'lg:pt-0' : 'lg:pt-6',
              )}
            >
              <SheetShape tall />
            </div>
            {(editing ? folded : !keys) ? null : editing ? (
              <div
                className="h-33 shrink-0 lg:h-(--keys)"
                style={{ '--keys': `${editorKeysPx}px` }}
              >
                <Skeleton shape="square" className="h-full" />
              </div>
            ) : (
              <div className="shrink-0" style={{ height: keysPx }}>
                <Skeleton shape="square" className="h-full" />
              </div>
            )}
          </div>
        ) : (
          <ChordSheetShape />
        )}
        {editing ? <NotationsShape /> : null}
      </div>
      {editing ? <div className="h-12 shrink-0 line-t max-lg:hidden" /> : null}
    </div>
  )
}

function RailShape({ rail, opens }: { rail: string; opens: boolean }) {
  const { hidden } = usePanelHidden(rail)
  const width = usePanelRoom(RAIL_PANEL)
  const chosen = useRouterState({
    select: ({ location }) => ('panel' in location.search ? location.search.panel : undefined),
  })
  const open = chosen === undefined ? opens : chosen !== 'none'
  return (
    <>
      <div className={cn('shrink-0 line-e max-lg:hidden', hidden ? 'w-8' : 'w-rail')} />
      {open ? <div className="shrink-0 line-e max-lg:hidden" style={{ width }} /> : null}
    </>
  )
}

function NotationsShape() {
  const { hidden } = usePanelHidden(NOTATIONS_PANEL.panel)
  const width = usePanelRoom(NOTATIONS_PANEL)
  const memory = use(PanelMemoryContext)
  const panel = useRouterState({
    select: ({ location }) => ('panel' in location.search ? location.search.panel : undefined),
  })
  const open = notationsStartOpen({
    roomy: useMediaQuery(ROOMY),
    twoPanels: useMediaQuery(TWO_PANELS),
    panel,
    hidden: memory.hidden,
  })
  return (
    <>
      {open && !hidden ? <div className="shrink-0 line-s max-lg:hidden" style={{ width }} /> : null}
      <div className={cn('shrink-0 line-s max-lg:hidden', hidden ? 'w-8' : 'w-rail')} />
    </>
  )
}

function NotesShape() {
  const { windowOf } = use(PanelMemoryContext)
  const panel = useRouterState({
    select: ({ location }) => ('panel' in location.search ? location.search.panel : undefined),
  })
  const properties = useRouterState({
    select: ({ location }) =>
      'properties' in location.search && location.search.properties === true,
  })
  const place = useStore(useRouter().options.context.views, selectPropertiesPlace)
  const aside = notesStepAside({
    wide: useMediaQuery(WIDE),
    railMode: windowOf('rail')?.mode,
    panel,
    notations: false,
    properties: properties && place !== 'bottom',
  })
  const { hidden } = usePanelHidden(NOTES_PANEL.panel, aside)
  const width = usePanelRoom(NOTES_PANEL)
  return (
    <div className="shrink-0 line-e max-lg:hidden" style={{ width: hidden ? '2rem' : width }} />
  )
}

function ChordSheetShape() {
  const keysShown = useRouterState({
    select: ({ location }) => !('keys' in location.search && location.search.keys === 'off'),
  })
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden px-4 pt-2.5 lg:px-12">
        <Skeleton shape="control" className="mb-2 h-8 w-48 lg:hidden" />
        <div className="flex gap-2">
          <Skeleton shape="control" className="h-11 w-20 lg:w-40" />
          <Skeleton shape="control" className="h-11 w-15" />
          <Skeleton shape="control" className="h-11 w-28" />
        </div>
        <Skeleton shape="control" className="h-16 w-46 lg:h-19" />
        <Skeleton shape="card" className="mt-2 h-12 w-full" />
      </div>
      {keysShown ? <Skeleton shape="square" className="h-28 shrink-0 lg:h-42.5" /> : null}
    </div>
  )
}

function DocsShape({ page }: { page: boolean }) {
  const { t } = useTranslation('common')
  return (
    <div
      data-slot="route-pending"
      role="status"
      aria-label={t('loading')}
      className="shown-late flex min-h-0 flex-1 flex-col bg-card"
    >
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-2">
        <Skeleton shape="control" className="m-1 size-9 shrink-0" />
        <Skeleton shape="control" className="h-5 w-32" />
      </div>
      <div
        className={cn(
          'grid min-h-0 flex-1 lg:grid-cols-[15rem_minmax(0,1fr)]',
          page && 'xl:grid-cols-[15rem_minmax(0,1fr)_14rem]',
        )}
      >
        <div className="hidden flex-col gap-6 border-e border-border px-4 py-6 lg:flex">
          {[...TEXT, ...TEXT].map((width, line) => (
            <Skeleton key={line} className={`h-4 ${width}`} />
          ))}
        </div>
        <div className="mx-auto w-full max-w-5xl overflow-hidden border-border 2xl:border-x">
          <div
            className={cn(
              'flex flex-col gap-3 px-4 pb-8 lg:px-12 lg:pb-12',
              page ? 'border-b border-border pt-4 lg:pt-8' : 'pt-8 lg:pt-12',
            )}
          >
            {page ? (
              <div className="flex h-11 items-center lg:h-8">
                <Skeleton className="h-4 w-32" />
              </div>
            ) : null}
            <Skeleton shape="control" className="h-10 w-2/5" />
            <Skeleton className="h-5 w-full max-w-prose" />
            <Skeleton className="h-5 w-3/5" />
            {page ? <Skeleton shape="card" className="mt-3 h-14 w-full" /> : null}
          </div>
          <div className={cn('px-4 lg:px-12', page && 'pt-12')}>
            {page ? <Skeleton shape="control" className="mb-6 h-8 w-36" /> : null}
            <Skeleton shape="card" className="h-90 w-full" />
          </div>
        </div>
        {page ? (
          <div className="hidden flex-col gap-6 border-s border-border px-4 py-8 xl:flex">
            {TEXT.map((width, line) => (
              <Skeleton key={line} className={`h-4 ${width}`} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function RunShape() {
  return (
    <>
      <div className="flex flex-col gap-12 pt-15 lg:pt-12 xl:mr-88">
        <Skeleton shape="tile" className="h-30 w-full lg:h-45" />
        <Skeleton shape="tile" className="h-30 w-full lg:h-45" />
      </div>
      <Skeleton
        shape="square"
        {...sizedBy('sidebar')}
        className="fixed inset-x-0 bottom-0 h-28 lg:h-42.5 lg:short-window:h-30 xl:right-88 lg:left-sidebar lg:group-data-[sidebar=collapsed]/main:left-sidebar-collapsed lg:group-data-[sidebar=focus]/main:left-0"
      />
      <div className="fixed inset-y-0 right-0 w-88 bg-card line-s max-xl:hidden" />
    </>
  )
}

function KeysShape({ high }: { high: boolean }) {
  const { view } = useDrawnPiano()
  const keys =
    view === '2d'
      ? FLAT_KEYS
      : high
        ? 'h-55 lg:h-71.5'
        : 'h-42.5 lg:h-auto lg:max-h-71.5 lg:aspect-[13/3]'
  return (
    <div className="flex flex-col gap-4">
      <Skeleton shape="square" className={cn('-mx-gutter landscape-phone:hidden', keys)} />
      <div className="mx-auto flex w-full flex-col gap-4 lg:max-w-220 lg:gap-6 lg:pt-3">
        <Skeleton shape="control" className="h-12 w-2/5 lg:h-16.5 lg:w-1/4" />
        <Skeleton shape="card" className="h-68 w-full lg:h-74" />
      </div>
    </div>
  )
}

function SongShape() {
  return (
    <div className="mx-auto -mt-3 flex w-full flex-col lg:max-w-220 gap-4 lg:grid lg:grid-cols-[minmax(0,23.75rem)_minmax(0,1fr)] lg:items-end lg:gap-8">
      <SheetShape />
      <div className="flex flex-col gap-4">
        <Skeleton shape="control" className="h-9 w-3/5" />
        <Skeleton className="h-4 w-2/5" />
        <Skeleton shape="control" className="h-12 w-full" />
      </div>
    </div>
  )
}

function SheetShape({ tall = false }: { tall?: boolean }) {
  return (
    <div
      className={`flex flex-col gap-12 card px-4 pt-8 ${tall ? 'h-[70dvh]' : 'h-86 lg:h-157.5'}`}
    >
      <Skeleton className="mx-auto h-6 w-3/5" />
      <Skeleton shape="tile" className="h-16 w-full" />
      <Skeleton shape="tile" className="h-16 w-full" />
      {tall ? <Skeleton shape="tile" className="h-16 w-full" /> : null}
    </div>
  )
}

function SongsShape({ of }: { of: 'songs' | 'all-songs' | 'playlist' }) {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  const tablet = useMediaQuery(TABLET)
  if (laptop && of === 'playlist')
    return (
      <div className="flex flex-col">
        <div className="flex h-10.5 items-center px-3">
          <Skeleton className="h-3.5 w-16" />
        </div>
        <Group surface="bare" loading={t('loading')} loadingRows={8} />
      </div>
    )
  if (laptop)
    return (
      <div className="flex flex-col gap-3">
        <div className="flex h-11 items-center">
          <Skeleton shape="control" className="h-5 w-24" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 9 }, (_, tile) => (
            <Skeleton key={tile} shape="card" className="h-21" />
          ))}
        </div>
      </div>
    )
  if (of !== 'songs')
    return (
      <div className="-mt-2.5 flex flex-col">
        <div className="flex gap-2">
          <Skeleton shape="control" className="h-11 flex-1" />
          <Skeleton shape="control" className="h-11 w-20" />
        </div>
        <div className="flex h-17 items-center">
          <Skeleton className="h-3.5 w-20" />
        </div>
        <Group loading={t('loading')} loadingRows={7} />
      </div>
    )
  return (
    <div className="-mt-1.5 flex flex-col">
      <Skeleton shape="control" className="h-11 w-full" />
      <div className="flex h-22 items-end pb-6">
        <Skeleton shape="control" className="h-5 w-24" />
      </div>
      <div className="-mx-gutter flex h-41 gap-3 overflow-hidden px-gutter">
        {Array.from({ length: 3 }, (_, song) => (
          <div key={song} className="flex w-33 shrink-0 flex-col gap-2">
            <Skeleton shape="card" className="h-18.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
      <div className="flex h-15.75 items-center">
        <Skeleton shape="control" className="h-5 w-24" />
      </div>
      {tablet ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3">
          {Array.from({ length: 6 }, (_, tile) => (
            <Skeleton key={tile} shape="card" className="h-21" />
          ))}
        </div>
      ) : (
        <Group loading={t('loading')} loadingRows={5} />
      )}
    </div>
  )
}

function TitledRows({ rows }: { rows: number }) {
  const { t } = useTranslation('common')
  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-6 items-center">
        <Skeleton className="h-3.5 w-28" />
      </div>
      <Group loading={t('loading')} loadingRows={rows} />
    </div>
  )
}

function GroupShape() {
  return (
    <div className="flex flex-col gap-8 pt-2 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:gap-x-12">
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Skeleton shape="card" className="size-14 shrink-0" />
          <Skeleton className="h-4 w-36" />
        </div>
        <TitledRows rows={2} />
      </div>
      <div className="flex flex-col gap-6">
        <TitledRows rows={3} />
        <TitledRows rows={2} />
      </div>
    </div>
  )
}

function ProfileShape() {
  return (
    <div className="flex flex-col gap-4 max-lg:-mt-2 lg:grid lg:grid-cols-2 lg:gap-8">
      <div className="flex items-center gap-4 lg:max-xl:col-span-2">
        <Skeleton shape="round" className="size-18 shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Skeleton className="h-6 w-48 max-w-full" />
          <Skeleton className="h-3.5 w-3/5 max-w-52" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 lg:max-xl:col-span-2">
        {[0, 1, 2].map((tile) => (
          <Skeleton key={tile} shape="card" className="h-22 lg:h-19" />
        ))}
      </div>
      {[0, 1].map((card) => (
        <div key={card} className={cn('flex flex-col gap-2', card === 1 && 'max-lg:hidden')}>
          <div className="flex h-12 items-center">
            <Skeleton shape="control" className="h-5 w-32" />
          </div>
          <Skeleton shape="card" className="h-37 lg:h-53" />
        </div>
      ))}
    </div>
  )
}

function LearnShape() {
  const { t } = useTranslation('common')
  const tablet = useMediaQuery(TABLET)
  return (
    <div className="flex flex-col gap-8 max-lg:-mt-1.5">
      <Skeleton shape="card" className="h-46 w-full lg:h-20.5" />
      <div className="flex flex-col gap-2">
        <div className="flex h-12 items-center">
          <Skeleton shape="control" className="h-5 w-24" />
        </div>
        {tablet ? (
          <div className="grid grid-cols-2 gap-x-6">
            {Array.from({ length: 4 }, (_, level) => (
              <div key={level} className="flex h-18 items-center gap-3">
                <Skeleton shape="tile" className="size-11 shrink-0" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Group loading={t('loading')} loadingRows={4} />
        )}
      </div>
      <div className="flex flex-col gap-2 max-lg:hidden">
        <div className="flex h-12 items-center">
          <Skeleton shape="control" className="h-5 w-24" />
        </div>
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }, (_, course) => (
            <Skeleton key={course} shape="card" className="h-52 lg:h-46" />
          ))}
        </div>
      </div>
    </div>
  )
}

function ExploreShape() {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  if (laptop)
    return (
      <div className="relative flex flex-col gap-4">
        <div className="absolute inset-e-0 -top-18 flex h-14 items-center gap-2">
          <Skeleton shape="control" className="h-11 w-75" />
          <Skeleton shape="control" className="h-11 w-26" />
        </div>
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:gap-4">
          <Skeleton shape="control" className="h-13 w-55 shrink-0" />
          <div className="flex gap-2 overflow-hidden">
            {CHIPS.map((width, chip) => (
              <Skeleton key={chip} shape="control" className={`h-11 shrink-0 ${width}`} />
            ))}
          </div>
        </div>
        <div className="border-t border-border">
          <div className="h-11 border-b border-border" />
          {Array.from({ length: 4 }, (_, song) => (
            <div key={song} className="flex h-15 items-center gap-3 border-b border-border px-3">
              <Skeleton shape="tile" className="size-11 shrink-0" />
              <Skeleton className="h-3.5 w-1/4" />
            </div>
          ))}
        </div>
      </div>
    )
  return (
    <div className="-mt-1.5 flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Skeleton shape="control" className="h-11 flex-1" />
          <Skeleton shape="control" className="h-11 w-25" />
        </div>
        <Skeleton shape="control" className="h-13 w-full" />
        <div className="flex gap-2 overflow-hidden">
          {CHIPS.map((width, chip) => (
            <Skeleton key={chip} shape="control" className={`h-11 shrink-0 ${width}`} />
          ))}
        </div>
      </div>
      <Group loading={t('loading')} loadingRows={4} />
    </div>
  )
}

function GroupsShape({ of }: { of: 'practice' | 'courses' }) {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  const tablet = useMediaQuery(TABLET)
  const cards = laptop && of === 'practice'
  return (
    <div
      className={cn('flex flex-col gap-6 max-lg:-mt-1.5', of === 'courses' && 'sm:gap-12 lg:pt-2')}
    >
      {GROUPS[of].map((parts, group) => (
        <div key={group} className="flex flex-col gap-2">
          <div className="flex h-12 items-center">
            <Skeleton shape="control" className="h-5 w-24" />
          </div>
          {tablet && !cards ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(max(15rem,calc((100%-4.5rem)/4)),1fr))] gap-x-6">
              {Array.from({ length: parts }, (_, course) => (
                <div key={course} className="flex h-16 items-center gap-3">
                  <Skeleton shape="tile" className="size-11 shrink-0" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-3.5 w-2/5" />
                    <Skeleton className="h-3 w-3/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : cards ? (
            <div className="grid grid-cols-3 gap-3 xl:grid-cols-5">
              {Array.from({ length: parts }, (_, part) => (
                <Skeleton key={part} shape="card" className="h-50" />
              ))}
            </div>
          ) : (
            <Group loading={t('loading')} loadingRows={parts} />
          )}
        </div>
      ))}
    </div>
  )
}

function TrainerShape() {
  const drilled = useRouterState({
    select: ({ location }) => drillsOf(lastPart(location.pathname)).length > 0,
  })
  return (
    <div className={cn('flex flex-col', drilled && 'pt-2.5 lg:pt-2')}>
      {drilled ? <Skeleton shape="control" className="h-14.5 w-full" /> : null}
      <div className={cn('flex items-end px-4 pb-3', drilled ? 'h-14' : 'h-10.5 lg:h-10')}>
        <Skeleton className="h-3.5 w-14" />
      </div>
      <Skeleton shape="card" className={cn('w-full', drilled ? 'h-69 lg:h-53' : 'h-42 lg:h-34')} />
      <div className="flex h-14 items-end px-4 pb-3">
        <Skeleton className="h-3.5 w-14" />
      </div>
      <Skeleton shape="card" className="h-27 w-full" />
    </div>
  )
}

function LibraryShape({ terms }: { terms: boolean }) {
  const { t } = useTranslation('common')
  const laptop = useMediaQuery(LAPTOP)
  return (
    <div className={cn('flex flex-col gap-3', !terms && 'max-lg:-mt-2')}>
      <Skeleton shape="control" className={cn('h-11 w-full', !terms && 'lg:hidden')} />
      {terms ? null : (
        <div aria-hidden className="flex max-w-90 flex-wrap gap-x-2 gap-y-3 lg:max-w-none">
          {CHIPS.map((width, chip) => (
            <Skeleton key={chip} shape="control" className={`h-11 ${width}`} />
          ))}
        </div>
      )}
      <div className="flex flex-col">
        {terms ? (
          <Skeleton shape="card" className="mt-24 mb-3 size-18 lg:mt-8" />
        ) : (
          <div className="flex h-15 items-center lg:h-25 lg:items-end lg:pb-3">
            <Skeleton shape="control" className="h-5 w-28" />
          </div>
        )}
        <Group
          surface={laptop || terms ? 'bare' : undefined}
          loading={t('loading')}
          loadingRows={6}
        />
      </div>
    </div>
  )
}

function LessonsShape({ cover }: { cover: boolean }) {
  const { t } = useTranslation('common')
  return (
    <div className="-mt-3 grid gap-8 lg:-mt-2 xl:grid-cols-[20rem_minmax(0,1fr)] xl:items-start xl:gap-12">
      <div className="flex flex-col gap-2">
        {cover ? <Skeleton shape="card" className="mb-2 h-33 w-full" /> : null}
        <Skeleton shape="control" className="my-1 h-8 w-3/5" />
        {TEXT.slice(0, 3).map((width) => (
          <Skeleton key={width} className={`my-1 h-4 ${width}`} />
        ))}
        <Skeleton shape="control" className="mt-6 h-11 w-3/4" />
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <Group loading={t('loading')} loadingRows={5} />
      </div>
    </div>
  )
}

function TempoShape() {
  return (
    <div className="mx-auto flex w-full max-w-190 flex-col gap-6">
      <Skeleton shape="card" className="mx-auto mt-6 h-21 w-32 lg:h-38 lg:w-53" />
      <Skeleton className="my-2.5 h-2 w-full" />
      <div className="flex h-27.5 gap-2 lg:h-28">
        {[1, 2, 3, 4].map((beat) => (
          <Skeleton shape="card" key={beat} className="flex-1" />
        ))}
      </div>
      <Skeleton shape="card" className="h-90 w-full" />
    </div>
  )
}
