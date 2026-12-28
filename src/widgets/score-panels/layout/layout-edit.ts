import { createContext, use, useState } from 'react'
import type { ParseKeys } from 'i18next'
import { useTranslation } from 'react-i18next'
import {
  formatOf,
  fullNotation,
  layoutOf,
  playersOf,
  staffNamingOf,
  usePlayerNames,
  type LayoutFormat,
  type LayoutRef,
  type NotationRules,
} from '@/entities/piece'
import { useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { flipped } from '@/shared/lib'
import { useLocale } from '@piano/ui/lib'
import { layoutChoices, type LayoutChoice, type ShownLayout } from './layout-choices'

export type SectionId =
  Extract<ParseKeys<'editor'>, `layout.groups.${string}`> extends `layout.groups.${infer Id}`
    ? Id
    : never

export function useLayoutEditOf(of: LayoutRef) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const [open, setOpen] = useState<ReadonlySet<SectionId>>(new Set(['pages']))
  const names = usePlayerNames(draft)
  const shown = layoutOf(draft, of)
  const custom = draft.layouts?.custom?.find((each) => `custom:${each.id}` === of)
  const ref = custom ? of : shown.ref
  const format = formatOf(draft.layouts, ref)
  const layout: ShownLayout = {
    ...shown.full,
    staffNames: staffNamingOf(shown.format, shown.players.length),
    ...fullNotation(draft.notation),
  }
  const change = (changed: LayoutFormat) =>
    actions.dispatch({ type: 'layout', layout: { ...format, ...changed }, of: ref })
  const changeRules = (changed: NotationRules) =>
    actions.dispatch({ type: 'notation', notation: { ...draft.notation, ...changed } })
  const choices = layoutChoices(layout, change, changeRules, t)
  return {
    draft,
    ref,
    kind: shown.kind,
    custom,
    format,
    layout,
    players: shown.players,
    everyPlayer: playersOf(draft),
    nameOf: (id: string) => names.get(id) ?? id,
    change,
    changeRules,
    choices,
    said: (id: ChoiceId) => saidOf(choices[id]),
    isOpen: (id: SectionId) => open.has(id),
    toggle: (id: SectionId) => setOpen((was) => flipped(was, id)),
  }
}

export type ChoiceId = keyof ReturnType<typeof layoutChoices>

const saidOf = ({ value, options }: LayoutChoice): string =>
  options.find((each) => each.value === value)?.label ?? value

export const LayoutEditContext = createContext<ReturnType<typeof useLayoutEditOf> | null>(null)

export function useLayoutEdit() {
  const edit = use(LayoutEditContext)
  if (!edit) throw new Error('A layout section stands outside the Layout panel')
  return edit
}

export function useRounded() {
  const format = new Intl.NumberFormat(useLocale(), { maximumFractionDigits: 1 })
  return (value: number) => format.format(value)
}
