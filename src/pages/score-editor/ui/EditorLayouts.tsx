import { useTranslation } from 'react-i18next'
import { useEffect, useEffectEvent, useMemo, type ReactNode } from 'react'
import { stavesOutside, useSaidHeader, useStaffNames } from '@/entities/piece'
import { voicesByStaff } from '@/features/playback'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import { useScoreLayouts } from '@/widgets/score-panels'
import { ScoreLayouts, PlayableScore } from '@/widgets/score-view'
import {
  type EditSearch,
  useEditorState,
  useEditorActions,
  useEditorStore,
  useScoreEditorContext,
} from '@/features/edit-score'
import { useEditorMusicView } from '../model/use-editor-music-view'

const PART_VIEW = { chordSymbols: true, lyrics: true, hidden: [] } as const

const EDITED_OPEN = { condense: false } as const

export function EditorLayouts({ children }: { children: ReactNode }) {
  const { performance } = useEditorMusicView()
  const { shown: main, beside, tabs, show, add } = useScoreLayouts()
  const { t } = useTranslation('editor')
  const setSearch = useSetSearch<EditSearch>()
  const laptop = useMediaQuery(LAPTOP)
  const actions = useEditorActions()
  const store = useEditorStore()
  const { meta, view: shown } = useScoreEditorContext()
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
  const addLayout = () => {
    add({ name: t('layout.custom.new') })
    if (laptop) setSearch({ panel: 'layout' })
    else shown.setMenuPlace('layout')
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
        beside,
        onNew: addLayout,
        onBeside: (next) => setSearch({ beside: next }),
        galley: stavesOutside(draft, main) ? children : undefined,
      }}
      format={undefined}
      sheet={(format, laidOut) => (
        <div className="h-full min-h-0 overflow-y-auto overscroll-contain">
          <PlayableScore
            view={view}
            sheet={{
              title: meta.title,
              credits,
              layout: format,
              laidOut,
              piano: !draft.leadSheet,
              staffNames: names,
              performance,
            }}
            onJump={editBar}
          />
        </div>
      )}
    />
  )
}
