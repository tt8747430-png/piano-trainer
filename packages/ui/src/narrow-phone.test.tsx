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
import { Choice } from '@piano/ui'
import { Fab } from '@piano/ui'
import {
  FloatingPiece,
  FloatingPieces,
  FloatingPlayPiece,
  FloatingPlaySplit,
} from './FloatingPieces'
import { PhoneBand, PhoneBandButton, PhoneMenuButton, PhoneTransport } from './music/PhoneBand'
import { Row } from '@piano/ui'
import { ActionMenu } from '@piano/ui'
import { PhoneMenuRow } from './PhoneMenuPanel'
import { Picker } from '@piano/ui'
import { Switch } from '@piano/ui/primitives/switch'
import { FieldRow } from './music/pickers/tempo-field'
import { Sheet, SheetContent } from '@piano/ui'
import { Stepper } from '@piano/ui'
import { TempoSteps } from './music/TempoSteps'
import { WideLink } from '@piano/ui'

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
      <FloatingPieces label="Jam" compact>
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

function cut(text: string): boolean {
  const element = page.getByText(text, { exact: true }).element()
  const { overflowX, overflowY } = getComputedStyle(element)
  return (
    (overflowX !== 'visible' && element.scrollWidth > element.clientWidth) ||
    (overflowY !== 'visible' && element.scrollHeight > element.clientHeight + 3)
  )
}

it('gives the name beside a stepper its whole width when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <Row
      as="static"
      title="Начальный темп"
      control={
        <Stepper
          label="Начальный темп"
          value={120}
          min={20}
          max={300}
          format={(value) => `${value} уд/мин`}
          onChange={nothing}
        />
      }
    />,
  )
  expect(cut('Начальный темп')).toBe(false)
  expect(page.getByText('Начальный темп', { exact: true }).element().clientWidth).toBeGreaterThan(
    120,
  )
  expect(outside(LETTERS_TWICE_AS_BIG)).toEqual([])
})

it('moves a switch’s knob to its end when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <>
      <Switch aria-label="Triads" defaultChecked />
      <button type="button">Next</button>
    </>,
  )
  const track = page.getByRole('switch').element()
  const knob = track.querySelector('[data-slot=switch-thumb]') ?? track
  await expect
    .poll(() => track.getBoundingClientRect().right - knob.getBoundingClientRect().right)
    .toBeLessThan(3)
})

it('writes a phone menu row out in full when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <PhoneMenuRow icon={Moon} label="Транспонировать" value="до мажор" onClick={nothing} />,
  )
  expect(cut('Транспонировать')).toBe(false)
  expect(cut('до мажор')).toBe(false)
  const row = page.getByRole('button').element()
  expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
})

it('writes a menu action out in full when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <ActionMenu
      label="More"
      trigger="More"
      actions={[
        { key: 'add', label: 'Добавить в избранное', icon: Moon, onSelect: nothing },
        { key: 'edit', label: 'Редактировать ноты', icon: Moon, onSelect: nothing },
      ]}
    />,
  )
  await page.getByRole('button', { name: 'More' }).click()
  await expect.element(page.getByRole('menuitem').first()).toBeVisible()
  expect(cut('Добавить в избранное')).toBe(false)
  expect(cut('Редактировать ноты')).toBe(false)
})

it("keeps a sheet's heading clear of its closing button when letters are twice as big", async () => {
  await size(LETTERS_TWICE_AS_BIG)
  await render(
    <Sheet open>
      <SheetContent title="Настройки определителя аккордов">
        <p>…</p>
      </SheetContent>
    </Sheet>,
  )
  const heading = page.getByRole('heading', { name: 'Настройки определителя аккордов' })
  await expect.element(heading).toBeVisible()
  const text = document.createRange()
  text.selectNodeContents(heading.element())
  const close = page.getByRole('button').last().element().getBoundingClientRect()
  expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(close.left)
  expect(close.right).toBeLessThanOrEqual(LETTERS_TWICE_AS_BIG)
})

it('keeps five long choices apart when letters are twice as big', async () => {
  const names = ['Названия нот', 'Ступени', 'Интервалы', 'Аппликатура', 'Нет']
  await show(
    LETTERS_TWICE_AS_BIG,
    <>
      <button type="button">.</button>
      <Choice
        label="Подписи"
        value="Нет"
        options={names.map((name) => ({ value: name, label: name }))}
        onChange={nothing}
      />
    </>,
  )
  for (const name of ['Ступени', 'Интервалы', 'Аппликатура', 'Нет']) {
    const label = page.getByText(name, { exact: true }).element()
    const words = document.createRange()
    words.selectNodeContents(label)
    const button = label.closest('[role=radio], label, button') ?? label
    expect(words.getBoundingClientRect().width).toBeLessThanOrEqual(
      button.getBoundingClientRect().width,
    )
  }
})

it('keeps a long floating button on the screen when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <Fab extended label="Review the missed ones" icon={Moon} onClick={nothing} />,
  )
  expect(outside(LETTERS_TWICE_AS_BIG)).toEqual([])
})

it('wraps a field with a long name when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <Picker
      look="field"
      label="Запись в тональности"
      value="C"
      options={[{ value: 'C', label: 'До мажор' }]}
      onChange={nothing}
    />,
  )
  const field = page.getByRole('button').element()
  expect(field.scrollWidth).toBeLessThanOrEqual(field.clientWidth)
})

it('puts a wide field under its name when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <FieldRow name="Обозначение темпа">
      <button type="button" className="w-[160px] shrink-0">
        Нет
      </button>
    </FieldRow>,
  )
  const name = page.getByText('Обозначение темпа').element().getBoundingClientRect()
  const field = page.getByRole('button').element().getBoundingClientRect()
  expect(field.left).toBeGreaterThanOrEqual(0)
  expect(field.top >= name.bottom || field.left >= name.right).toBe(true)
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

function wordsPastTheEdge(width: number): string[] {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const past: string[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const range = document.createRange()
    range.selectNodeContents(node)
    const { right, width: wide } = range.getBoundingClientRect()
    if (wide > 1 && right > width) past.push(node.textContent ?? '')
  }
  return past
}

it('wraps the long names of a list when letters are twice as big', async () => {
  await show(
    LETTERS_TWICE_AS_BIG,
    <Picker
      label="Scale"
      value="major"
      options={[
        { value: 'major', label: 'Major' },
        { value: 'half-whole', label: 'Diminished (half-whole), eight notes' },
      ]}
      onChange={nothing}
    />,
  )
  await page.getByText('Major').first().click()
  await expect.element(page.getByRole('option').nth(1)).toBeVisible()
  await expect.poll(() => wordsPastTheEdge(LETTERS_TWICE_AS_BIG)).toEqual([])
})

it('keeps a switch clear of its long name and its info button when letters are twice as big', async () => {
  await size(LETTERS_TWICE_AS_BIG)
  await render(
    <div style={{ width: 169 }}>
      <Row
        as="switch"
        title="Advance automatically"
        info="After a right answer"
        checked
        onCheckedChange={nothing}
      />
    </div>,
  )
  const name = page.getByRole('button').element().getBoundingClientRect()
  const control = page.getByRole('switch').element().getBoundingClientRect()
  expect(control.top >= name.bottom || control.left >= name.right).toBe(true)
})
