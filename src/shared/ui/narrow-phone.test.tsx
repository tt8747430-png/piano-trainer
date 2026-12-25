import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { Moon } from 'lucide-react'
import type { ReactNode } from 'react'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Choice } from './Choice'
import {
  FloatingPiece,
  FloatingPieces,
  FloatingPlayPiece,
  FloatingPlaySplit,
} from './FloatingPieces'
import { PhoneBand, PhoneBandButton, PhoneMenuButton, PhoneTransport } from './PhoneBand'
import { Row } from './Row'
import { TempoSteps } from './TempoSteps'
import { WideLink } from './WideLink'

await allLocalesReady()

const HEIGHT = 700
const LETTERS_TWICE_AS_BIG = 201
const WIDTHS = [360, 320, LETTERS_TWICE_AS_BIG]
const nothing = () => undefined
const { innerWidth, innerHeight } = window

async function size(width: number) {
  await page.viewport(width, HEIGHT)
  if (width === LETTERS_TWICE_AS_BIG)
    document.documentElement.style.setProperty('--spacing', '2.5px')
}

afterEach(async () => {
  document.documentElement.style.removeProperty('--spacing')
  await page.viewport(innerWidth, innerHeight)
})

async function show(width: number, children: ReactNode) {
  await size(width)
  const router = createRouter({
    routeTree: createRootRoute({ component: () => children }),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  await render(<RouterProvider router={router} />)
  await expect.element(page.getByRole('button').first()).toBeVisible()
}

function outside(width: number): string[] {
  return page
    .getByRole('button')
    .elements()
    .filter((button) => {
      const { left, right } = button.getBoundingClientRect()
      return left < 0 || right > width
    })
    .map((button) => button.textContent || (button.getAttribute('aria-label') ?? ''))
}

it.each(WIDTHS)('keeps every button of the top bar on a screen %i px wide', async (width) => {
  await show(
    width,
    <PhoneBand label="Song">
      <PhoneBandButton label="View">V</PhoneBandButton>
      <PhoneTransport
        playing={false}
        playLabel="Play"
        onStart={nothing}
        onPlay={nothing}
        loop={false}
        loopLabel="Loop"
        onLoop={nothing}
        optionsOpen={false}
        onOptions={nothing}
      />
      <PhoneBandButton label="Keys" end>
        K
      </PhoneBandButton>
      <PhoneMenuButton open={false} />
    </PhoneBand>,
  )
  expect(outside(width)).toEqual([])
})

it.each(WIDTHS)('keeps the play dock on a screen %i px wide', async (width) => {
  await show(
    width,
    <div className="px-gutter">
      <FloatingPieces label="Playback">
        <FloatingPiece label="Tempo" caption="Уд/мин">
          72
        </FloatingPiece>
        <FloatingPlaySplit
          label="Играть гамму"
          playing={false}
          onPlay={nothing}
          menuLabel="How"
          menu={(trigger) => trigger}
        />
        <FloatingPiece label="Hands" caption="Руки">
          H
        </FloatingPiece>
      </FloatingPieces>
      <FloatingPieces label="Jam" tool>
        <FloatingPiece label="Options" caption="Параметры">
          O
        </FloatingPiece>
        <FloatingPlayPiece label="Играть" playing={false} onClick={nothing} />
        <FloatingPiece label="Speed" caption="Темп">
          72 уд/мин
        </FloatingPiece>
      </FloatingPieces>
    </div>,
  )
  expect(outside(width)).toEqual([])
})

it.each(WIDTHS)('keeps the tempo steps on a screen %i px wide', async (width) => {
  await show(
    width,
    <div className="px-gutter">
      <TempoSteps bpm={120} onStep={nothing} />
    </div>,
  )
  expect(outside(width)).toEqual([])
})

it.each([402, ...WIDTHS])('keeps four long options on a screen %i px wide', async (width) => {
  await size(width)
  await render(
    <div className="px-gutter">
      <Choice
        label="Направление"
        value="up"
        onChange={nothing}
        options={[
          { value: 'up', label: 'Вверх' },
          { value: 'down', label: 'Вниз' },
          { value: 'both', label: 'Вверх и вниз' },
          { value: 'fifths', label: 'По квинтовому кругу' },
        ]}
      />
    </div>,
  )
  const right = Math.max(
    ...page
      .getByRole('radio')
      .elements()
      .map((each) => each.getBoundingClientRect().right),
  )
  expect(right).toBeLessThanOrEqual(width)
})

it.each(WIDTHS)('keeps a row with a long value on a screen %i px wide', async (width) => {
  await show(
    width,
    <Row
      title="Appearance"
      value="Match system"
      icon={Moon}
      paint="lilac"
      opens
      onClick={nothing}
    />,
  )
  const chevron = document.querySelector('[data-slot=row-chevron]')?.getBoundingClientRect()
  expect(chevron?.right).toBeLessThanOrEqual(width)
})

it('wraps a long title inside its button', async () => {
  await page.viewport(320, HEIGHT)
  await render(
    <div className="px-gutter">
      <WideLink label="Начать: Как ориентироваться на клавиатуре" render={<a href="/" />} />
    </div>,
  )
  const link = page.getByRole('link').element()
  expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth)
})
