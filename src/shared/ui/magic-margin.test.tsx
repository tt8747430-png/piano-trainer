import { useRef } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementsIn, SLOT_HOOK } from '@/shared/lib'
import { MagicMargin } from './MagicMargin'

const BARS = [0, 1, 2, 3]

function Strip() {
  const system = useRef<HTMLDivElement>(null)
  return (
    <div ref={system} style={{ position: 'relative', width: 800, height: 80 }}>
      <div {...SLOT_HOOK.on('score')}>
        <svg width="800" height="80" viewBox="0 0 800 80">
          <style>{'.brace { fill: none; }'}</style>
          <defs>
            <path id="head" d="M0 0h8v8h-8z" />
          </defs>
          <g className="system">
            <path className="brace" d="M0 0v80" />
            {BARS.map((bar) => (
              <g key={bar} className="measure">
                <rect className="clef" x={bar * 200} width="10" height="40" />
                <g className="note">
                  <rect x={bar * 200 + 60} width="8" height="8" />
                </g>
              </g>
            ))}
          </g>
        </svg>
      </div>
      <MagicMargin system={system} />
    </div>
  )
}

it('keeps the start of the first bar in view, and copies no bar after it', async () => {
  const screen = await render(<Strip />)
  const copied = (selector: string) =>
    elementsIn(screen.container, `${SLOT_HOOK.is('magic-margin')} ${selector}`, SVGElement).length
  await expect.poll(() => copied('.clef')).toBe(1)
  expect(copied('.measure')).toBe(1)
  expect(copied('.brace')).toBe(1)
  expect(screen.container.querySelectorAll('#head')).toHaveLength(1)
  expect(screen.container.querySelectorAll('style')).toHaveLength(1)
})
