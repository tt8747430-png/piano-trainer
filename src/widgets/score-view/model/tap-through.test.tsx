import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { CHOOSE_AT_HOOK } from '@/shared/ui/score'
import { isTap, tapThrough } from './tap-through'

const BOX = { position: 'fixed', left: 40, top: 40, width: 60, height: 60 } as const

it('gives a tap on a handle to the bar under it, at the same point', async () => {
  const choose = vi.fn()
  const grip = vi.fn()
  await render(
    <>
      <button
        type="button"
        aria-label="Bar 1"
        {...CHOOSE_AT_HOOK.on(0)}
        style={BOX}
        onClick={(event) => choose(event.clientX, event.clientY, event.detail)}
      />
      <span style={BOX} onClick={grip} />
    </>,
  )
  tapThrough(new MouseEvent('click', { clientX: 70, clientY: 55 }))
  expect(choose).toHaveBeenCalledExactlyOnceWith(70, 55, 1)
  expect(grip).not.toHaveBeenCalled()
})

it('tells a tap from a drag', () => {
  expect(isTap({ clientX: 10, clientY: 10 }, { clientX: 14, clientY: 12 })).toBe(true)
  expect(isTap({ clientX: 10, clientY: 10 }, { clientX: 24, clientY: 10 })).toBe(false)
})
