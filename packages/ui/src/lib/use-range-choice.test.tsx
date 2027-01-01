import { act, useState } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useRangeChoice } from './use-range-choice'
import { withChosen } from './with-chosen'

const SONGS = ['a', 'b', 'c', 'd', 'e']

function useSongs() {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())
  const choose = useRangeChoice(SONGS, {
    has: (id) => chosen.has(id),
    choose: (ids, on) => setChosen((was) => withChosen(was, ids, on)),
  })
  return { chosen: [...chosen].sort().join(''), choose, begin: setChosen }
}

it('chooses from the row chosen last to the one pressed with Shift', async () => {
  const { result } = await renderHook(useSongs)
  await act(async () => result.current.choose('b', false))
  await act(async () => result.current.choose('d', true))
  expect(result.current.chosen).toBe('bcd')
})

it('never starts a range from a selection already let go of', async () => {
  const { result } = await renderHook(useSongs)
  await act(async () => result.current.choose('a', false))
  await act(async () => result.current.begin(new Set()))
  await act(async () => result.current.choose('d', true))
  expect(result.current.chosen).toBe('d')
  await act(async () => result.current.begin(new Set()))
  await act(async () => result.current.begin(new Set(['c'])))
  await act(async () => result.current.choose('e', true))
  expect(result.current.chosen).toBe('cde')
})
