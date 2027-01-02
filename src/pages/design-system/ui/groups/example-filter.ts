import { filterOf, type SearchFilter } from '@piano/ui'
import { stateOf, written } from '../../model/code-of'

type Given<T extends string> = Parameters<typeof filterOf<T>>[0]

export function exampleFilter<T extends string>(given: Given<T>): SearchFilter {
  const { id, value } = given
  const { setter, line } = stateOf(id, value)
  const shown = {
    ...given,
    value: written({}, id, line),
    onChange: written(() => undefined, setter),
  }
  return written(filterOf(given), (print) => `filterOf(${print(shown)})`, filterOf)
}
