import type { RefObject } from 'react'
import { useRangeChoice } from './use-range-choice'
import { useSlideChoice } from './use-slide-choice'
import { withChosen } from './with-chosen'

export function useListChoice<Id extends string>(
  list: RefObject<HTMLElement | null>,
  choice: {
    readonly on: boolean
    readonly ids: readonly Id[]
    readonly chosen: ReadonlySet<Id>
    readonly onChoose: (chosen: ReadonlySet<Id>) => void
  },
): (id: Id, range: boolean) => void {
  const { ids, chosen, onChoose } = choice
  useSlideChoice(list, choice)
  return useRangeChoice(ids, {
    has: (id) => chosen.has(id),
    choose: (some, on) => onChoose(withChosen(chosen, some, on)),
  })
}
