import { useRouter, useSearch } from '@tanstack/react-router'
import {
  besideStillThere,
  layoutStillThere,
  newCustomId,
  newCustomName,
  playersOf,
  withTab,
  type LayoutFormat,
  type LayoutRef,
} from '@/entities/piece'
import {
  useEditorState,
  useEditorActions,
  useScoreEditorContext,
  type EditSearch,
} from '@/features/edit-score'
import { useLayoutTabs } from '@/features/preferences'
import { useSetSearch } from '@/shared/lib'

export function useScoreLayouts() {
  const { layout = 'score', beside }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const actions = useEditorActions()
  const { meta } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const { views } = useRouter().options.context
  const tabs = useLayoutTabs(views, meta.id)
  const shown = layoutStillThere(draft, layout)
  const show = (next: LayoutRef) =>
    setSearch({
      layout: next === 'score' ? undefined : next,
      ...(beside === next ? { beside: undefined } : {}),
    })
  const open = (next: LayoutRef) => {
    tabs.save(withTab(tabs.saved, shown, next))
    show(next)
  }
  const add = ({
    name,
    players = playersOf(draft).map((player) => player.id),
    format,
  }: {
    name: string
    players?: readonly string[]
    format?: LayoutFormat
  }) => {
    actions.dispatch({
      type: 'customLayout',
      edit: {
        kind: 'add',
        name: newCustomName(draft.layouts, name),
        players,
        ...(format ? { format } : {}),
      },
    })
    open(`custom:${newCustomId(draft.layouts)}`)
  }
  return { shown, beside: besideStillThere(draft, beside, shown), tabs, show, open, add }
}
