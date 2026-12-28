import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { ScorePaper } from './ScorePaper'

it.each([
  ['none', []],
  ['left', ['left']],
  ['both', ['left', 'right']],
] as const)(
  'draws dividers %s between two systems, none before the closing text',
  async (sides, drawn) => {
    await render(
      <ScorePaper
        number={1}
        filled={false}
        gap={20}
        dividers={{ sides, space: 5, braced: true }}
        blocks={[
          { key: '1', system: true, content: <div /> },
          { key: '2', system: true, content: <div /> },
          { key: 'end', content: <p /> },
        ]}
      />,
    )
    const signs = [...document.querySelectorAll(SLOT_HOOK.is('system-divider'))]
    expect(signs.map((sign) => sign.getAttribute('data-side'))).toEqual(drawn)
  },
)
