import { createRef } from 'react'
import { afterEach, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { PHONE_PAGE_INSET, ScorePaper } from './ScorePaper'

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
