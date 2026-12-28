import { useState } from 'react'
import { filterOf, type SearchFilter } from '@piano/ui'
import { declaration, written } from '../../model/code-of'

type Given<T extends string> = Parameters<typeof filterOf<T>>[0]

export function exampleFilter<T extends string>(given: Given<T>): SearchFilter {
  const { id, value } = given
  const setter = `set${id.charAt(0).toUpperCase()}${id.slice(1)}`
  const state = declaration(
    (print) => `const [${id}, ${setter}] = useState(${print(value)})`,
    useState,
  )
  const shown = {
    ...given,
    value: written({}, id, state),
    onChange: written(() => undefined, setter),
  }
  return written(filterOf(given), (print) => `filterOf(${print(shown)})`, filterOf)
}
