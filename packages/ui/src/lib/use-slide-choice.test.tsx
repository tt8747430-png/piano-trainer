import { useRef, useState } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { page } from 'vitest/browser'
import '@/styles/index.css'
import { Row } from '../Row'
import { SLIDE_ROW_HOOK, SLOT_HOOK } from './dom-hooks'
import { useSlideChoice } from './use-slide-choice'

const SONGS = ['a', 'b', 'c', 'd', 'e']

function Songs({ first, tick = 'first' }: { first?: string; tick?: 'first' | 'last' }) {
  const list = useRef<HTMLUListElement>(null)
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set(first ? [first] : []))
  useSlideChoice(list, { on: true, ids: SONGS, chosen, onChoose: setChosen })
  return (
    <>
      <ul ref={list}>
        {SONGS.map((id) => (
          <li key={id} {...SLIDE_ROW_HOOK.on(id)}>
            <Row
              as="check"
              tick={tick}
              title={id}
              checked={chosen.has(id)}
              onCheckedChange={() => undefined}
            />
          </li>
        ))}
      </ul>
      <output>{[...chosen].sort().join('')}</output>
    </>
  )
}

const chosen = () => page.getByRole('status').element().textContent

function slide(type: string, to: string) {
  const row = page.getByRole('checkbox', { name: to }).element()
  const tick = row.querySelector(SLOT_HOOK.is('checkbox-picture')) ?? row
  const { left, top } = tick.getBoundingClientRect()
  const buttons = type === 'pointerup' ? 0 : 1
  tick.dispatchEvent(
    new PointerEvent(type, { bubbles: true, clientX: left + 2, clientY: top + 2, buttons }),
  )
}

it.each(['first', 'last'] as const)(
  'chooses every row a finger slides over from its tick standing %s, and lets go of them on the way back',
  async (tick) => {
    await render(<Songs tick={tick} />)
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
  },
)

it('goes on from the row whose hold began the selection', async () => {
  await render(<Songs first="d" />)
  slide('pointermove', 'd')
  slide('pointermove', 'b')
  await expect.poll(chosen).toBe('bcd')
})
