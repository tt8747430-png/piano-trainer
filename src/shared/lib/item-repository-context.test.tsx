import { useMemo } from 'react'
import { describe, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { createRepositoryContext } from './item-repository-context'
import { composeSources, type ItemSource } from './item-sources'

interface Thing {
  readonly id: string
}

function changingSource(start: readonly Thing[]) {
  let things = start
  const listeners = new Set<() => void>()
  const source: ItemSource<Thing, never> = {
    items: () => things,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
  const set = (next: readonly Thing[]) => {
    things = next
    listeners.forEach((listener) => listener())
  }
  return { source, set }
}

const context = createRepositoryContext<Thing, never>('Things')

function Count() {
  const repository = context.useRepository()
  const count = useMemo(() => repository.items().length, [repository])
  return <p>{`${count} things`}</p>
}

describe('a repository read in a memo', () => {
  it('is a new snapshot when its items change, so the memo runs again', async () => {
    const { source, set } = changingSource([{ id: 'a' }])
    const repository = composeSources([source])
    const shown = await render(
      <context.Provider repository={repository}>
        <Count />
      </context.Provider>,
    )
    await expect.element(shown.getByText('1 things')).toBeVisible()
    set([{ id: 'a' }, { id: 'b' }])
    await expect.element(shown.getByText('2 things')).toBeVisible()
  })
})
