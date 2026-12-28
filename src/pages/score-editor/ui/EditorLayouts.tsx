import { useRouter, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useEffect, useEffectEvent, useMemo, type ReactNode } from 'react'
import {
  playersOf,
  newCustomId,
  newCustomName,
  stavesOutside,
  useSaidHeader,
  useStaffNames,
  type LayoutRef,
  withTab,
} from '@/entities/piece'
import { useLayoutTabs } from '@/features/preferences'
import { voicesByStaff } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import { useSetSearch } from '@/shared/lib'
import { ScoreLayouts, PlayableScore } from '@/widgets/score-view'
import { type EditSearch, useEditorState, useScoreEditorContext } from '@/features/edit-score'

const NO_HEADINGS: readonly string[] = []
const PART_VIEW = { chordSymbols: true, lyrics: true, hidden: [] } as const
const still = () => {}

const EDITED_OPEN = { condense: false } as const

export function EditorLayouts({
  performance,
  children,
}: {
  performance: Performance
  children: ReactNode
}) {
  const { layout: main = 'score', beside }: Partial<EditSearch> = useSearch({ strict: false })
  const { t } = useTranslation('editor')
  const setSearch = useSetSearch<EditSearch>()
  const { meta, actions, store, view: shown } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const layer = useEditorState((state) => state.layer)
  const names = useStaffNames(draft.staves)
  const credits = useSaidHeader(draft.header)
  const voices = useMemo(() => voicesByStaff(performance.notes), [performance.notes])
  const music = useMemo(
    () => ({
      ...draft,
      layouts: { ...draft.layouts, score: { ...draft.layouts.score, ...EDITED_OPEN } },
    }),
    [draft],
  )
  const { views } = useRouter().options.context
  const tabs = useLayoutTabs(views, meta.id)
  const show = (layout: LayoutRef) =>
    setSearch({
      layout: layout === 'score' ? undefined : layout,
      ...(beside === layout ? { beside: undefined } : {}),
    })
  const addLayout = () => {
    const id = newCustomId(draft.layouts)
    actions.dispatch({
      type: 'customLayout',
      edit: {
        kind: 'add',
        name: newCustomName(draft.layouts, t('layout.custom.new')),
        players: playersOf(draft).map((player) => player.id),
      },
    })
    tabs.save(withTab(tabs.saved, main, `custom:${id}`))
    setSearch({ layout: `custom:${id}`, panel: 'layout' })
  }
  const view = useMemo(() => ({ ...PART_VIEW, layout: shown.layout }), [shown.layout])
  const showEdit = useEffectEvent(() => {
    if (!stavesOutside(store.getState().draft, main)) show('score')
  })
  useEffect(
    () =>
      store.subscribe((now, was) => {
        if (now.draft !== was.draft) showEdit()
      }),
    [store],
  )
  const editBar = (at: number) => {
    const tick = performance.beatGroups[at]?.tick
    if (tick !== undefined) actions.dispatch({ type: 'place', tick, layer })
    show('score')
  }
  return (
    <ScoreLayouts
      layouts={{
        music,
        voices,
        main,
        tabs: {
          saved: tabs.saved,
          onChange: (open, next) => {
            tabs.save(open)
            show(next)
          },
        },
        beside: beside === main ? undefined : beside,
        onNew: addLayout,
        onBeside: (next) => setSearch({ beside: next }),
        galley: stavesOutside(draft, main) ? children : undefined,
      }}
      format={undefined}
      sheet={(format, laidOut) => (
        <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
          <PlayableScore
            view={view}
            performance={performance}
            laidOut={laidOut}
            layout={format}
            title={meta.title}
            credits={credits}
            piano={!draft.leadSheet}
            staffNames={names}
            headings={NO_HEADINGS}
            current={0}
            cursor={false}
            loop={null}
            fingers={false}
            names={false}
            positions={false}
            muted={undefined}
            onJump={editBar}
            onLoopChange={still}
          />
        </div>
      )}
    />
  )
}
