import { createRef } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { elementIn } from '../lib/elements'
import { PHONE_PAGE_INSET, ScorePaper } from './ScorePaper'

const LANDSCAPE = {
  width: 1123,
  height: 794,
  margins: { top: 40, right: 60, bottom: 50, left: 80 },
}

it('draws a page in its own size and leaves its own margins', async () => {
  await render(
    <ScorePaper
      form="printed"
      gap={20}
      page={LANDSCAPE}
      pages={[
        { number: 1, filled: false, blocks: [{ key: '1', content: <div data-slot="music" /> }] },
      ]}
    />,
  )
  const box = (slot: string) => document.querySelector(slot)?.getBoundingClientRect()
  const paper = box(SLOT_HOOK.is('sheet-page'))
  const music = box('[data-slot="music"]')
  expect(paper).toMatchObject({ width: 1123, height: 794 })
  expect(music?.width).toBe(1123 - 60 - 80)
  expect((music?.left ?? 0) - (paper?.left ?? 0)).toBe(80)
})

it.each([
  ['none', []],
  ['left', ['left']],
  ['both', ['left', 'right']],
] as const)(
  'draws dividers %s between two systems, none before the closing text',
  async (sides, drawn) => {
    await render(
      <ScorePaper
        form="printed"
        page={LANDSCAPE}
        gap={20}
        dividers={{ sides, space: 5, braced: true }}
        pages={[
          {
            number: 1,
            filled: false,
            blocks: [
              { key: '1', system: true, content: <div /> },
              { key: '2', system: true, content: <div /> },
              { key: 'end', content: <p /> },
            ],
          },
        ]}
      />,
    )
    const signs = [...document.querySelectorAll(SLOT_HOOK.is('system-divider'))]
    expect(signs.map((sign) => sign.getAttribute('data-side'))).toEqual(drawn)
  },
)

const DESK = 360

afterEach(() => {
  document.documentElement.style.removeProperty('--spacing')
})

it.each(['4px', '8px'])('leaves the music the width it is laid out for at %s', async (spacing) => {
  document.documentElement.style.setProperty('--spacing', spacing)
  await render(
    <div style={{ width: DESK }}>
      <ScorePaper form="phone" view={createRef()}>
        <div data-testid="music" />
      </ScorePaper>
    </div>,
  )
  const music = document.querySelector('[data-testid=music]')
  expect(music?.clientWidth).toBe(DESK - PHONE_PAGE_INSET)
})

it.each([
  ['apart', 60, 90, 150],
  ['together', 90, 60, 70],
  ['hardly', 60, 63, undefined],
])('sizes the notes when two fingers move %s', async (_, from, to, size) => {
  const onSize = vi.fn()
  await render(
    <ScorePaper
      form="phone"
      view={createRef()}
      pinched={{ size: 100, sizes: [70, 100, 150], onSize }}
    >
      <div data-testid="music" />
    </ScorePaper>,
  )
  const music = elementIn(document, '[data-testid=music]', HTMLElement)
  if (!music) throw new Error('the music is on the page')
  const touch = (type: string, apart: number) =>
    music.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches: [0, apart].map(
          (clientX, identifier) => new Touch({ identifier, target: music, clientX, clientY: 20 }),
        ),
      }),
    )
  touch('touchstart', from)
  touch('touchmove', to)
  expect(onSize).not.toHaveBeenCalled()
  music.dispatchEvent(new TouchEvent('touchend', { bubbles: true }))
  expect(onSize.mock.calls).toEqual(size === undefined ? [] : [[size]])
})
