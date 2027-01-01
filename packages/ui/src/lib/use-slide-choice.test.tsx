import { useRef, useState } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import { SLIDE_ROW_HOOK } from './dom-hooks'
import { useSlideChoice } from './use-slide-choice'

const SONGS = ['a', 'b', 'c', 'd', 'e']

function Songs({ first }: { first?: string }) {
  const list = useRef<HTMLUListElement>(null)
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set(first ? [first] : []))
  useSlideChoice(list, { on: true, ids: SONGS, chosen, onChoose: setChosen })
  return (
    <>
      <ul ref={list}>
        {SONGS.map((id) => (
          <li key={id} {...SLIDE_ROW_HOOK.on(id)} style={{ height: 40 }}>
            <button type="button">{id}</button>
          </li>
        ))}
      </ul>
      <output>{[...chosen].sort().join('')}</output>
    </>
  )
}

const chosen = () => page.getByRole('status').element().textContent

function slide(type: string, to: string) {
  const tick = page.getByRole('button', { name: to }).element()
  const { left, top } = tick.getBoundingClientRect()
  const buttons = type === 'pointerup' ? 0 : 1
  tick.dispatchEvent(
    new PointerEvent(type, { bubbles: true, clientX: left + 2, clientY: top + 2, buttons }),
  )
}

it('chooses every row a finger slides over from its tick, and lets go of them on the way back', async () => {
  await render(<Songs />)
  slide('pointerdown', 'b')
  slide('pointermove', 'd')
  await expect.poll(chosen).toBe('bcd')
  slide('pointermove', 'c')
  await expect.poll(chosen).toBe('bc')
  slide('pointerup', 'c')
  slide('pointermove', 'e')
  slide('pointerdown', 'c')
  slide('pointermove', 'a')
  await expect.poll(chosen).toBe('')
})

it('goes on from the row whose hold began the selection', async () => {
  await render(<Songs first="d" />)
  slide('pointermove', 'd')
  slide('pointermove', 'b')
  await expect.poll(chosen).toBe('bcd')
})
