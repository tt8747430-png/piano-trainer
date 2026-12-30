import { afterEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { qualityParams } from '@/shared/lib'
import { note, noteParam, writtenSymbol } from '@piano/music'
import { REDUCED_MOTION } from '@piano/ui/lib'
import '@/styles/index.css'
import { viewChord } from '../model/chord-view'
import { ChordStaff } from './ChordStaff'

await allLocalesReady()

const nothing = () => undefined

afterEach(() => vi.restoreAllMocks())

it('lets the wheel scroll the page over the staff', async () => {
  await i18n.changeLanguage('en')
  const { chord, placed, fingers } = viewChord({
    root: noteParam(note('C')),
    ...qualityParams('maj'),
    voicing: 'close',
    inversion: 0,
    hands: 'rh',
  })
  await render(
    <div style={{ height: 3000 }}>
      <ChordStaff
        chords={[{ placed, fingers, symbol: writtenSymbol(chord) }]}
        at={0}
        onPick={nothing}
        onName={nothing}
        onAdd={nothing}
      />
    </div>,
  )
  const staff = page.getByRole('region')
  await expect.element(staff.getByRole('button', { name: 'Add a chord' })).toBeVisible()
  await userEvent.wheel(staff, { delta: { y: 200 } })
  await expect.poll(() => window.scrollY).toBeGreaterThan(100)
})

it.each([note('C'), note('F', 1)])(
  'keeps the finger numbers of $letter$accidental maj7 clear of the barline for both hands',
  async (root) => {
    await i18n.changeLanguage('en')
    const { chord, placed, fingers } = viewChord({
      root: noteParam(root),
      ...qualityParams('maj7'),
      voicing: 'close',
      inversion: 0,
      hands: 'both',
    })
    await render(
      <ChordStaff
        chords={[{ placed, fingers, symbol: writtenSymbol(chord) }]}
        at={0}
        onPick={nothing}
        onName={nothing}
        onAdd={nothing}
      />,
    )
    const clearance = () => {
      const staff = page.getByRole('region').element()
      const numbers = [...staff.querySelectorAll('span.font-semibold')].map(
        (number) => number.getBoundingClientRect().right,
      )
      const bar = staff.querySelector('g.measure g.staff > path')?.getBoundingClientRect().right
      return bar === undefined || numbers.length === 0 ? null : bar - Math.max(...numbers)
    }
    await expect.poll(clearance, { timeout: 8000 }).toBeGreaterThan(6)
  },
)

it.each([304, 319, 346])(
  'shows one chord and its + whole in a phone card %i wide',
  async (width) => {
    await i18n.changeLanguage('en')
    await page.viewport(402, 874)
    const { chord, placed, fingers } = viewChord({
      root: noteParam(note('F', 1)),
      ...qualityParams('maj7'),
      voicing: 'close',
      inversion: 0,
      hands: 'both',
    })
    await render(
      <div style={{ width }}>
        <ChordStaff
          chords={[{ placed, fingers, symbol: writtenSymbol(chord) }]}
          at={0}
          onPick={nothing}
          onName={nothing}
          onAdd={nothing}
        />
      </div>,
    )
    const staff = page.getByRole('region')
    await expect.element(staff.getByRole('button', { name: 'Add a chord' })).toBeVisible()
    const beyond = () => {
      const scroller = staff.element().firstElementChild
      return scroller ? scroller.scrollWidth - scroller.clientWidth : null
    }
    await expect.poll(beyond).toBe(0)
  },
)

it.each([402, 1280])('keeps every chord name inside its own bar at %i wide', async (width) => {
  await i18n.changeLanguage('en')
  await page.viewport(width, 874)
  const { placed, fingers } = viewChord({
    root: noteParam(note('C', 1)),
    ...qualityParams('maj7'),
    voicing: 'close',
    inversion: 0,
    hands: 'both',
  })
  const symbols = ['C#m7b5/G#', 'C#maj7#11/G#', 'F#m7b5/C#', 'C']
  await render(
    <div style={{ width: width - 56 }}>
      <ChordStaff
        chords={symbols.map((symbol) => ({ placed, fingers, symbol }))}
        at={1}
        onPick={nothing}
        onName={nothing}
        onAdd={nothing}
      />
    </div>,
  )
  const names = page.getByRole('region').getByRole('button', { name: /^Change/ })
  await expect.poll(() => names.elements().length, { timeout: 8000 }).toBe(symbols.length)
  const beyond = () =>
    Math.max(
      ...names.elements().map((name) => {
        const words = name.firstElementChild?.getBoundingClientRect().width ?? Infinity
        return words - name.getBoundingClientRect().width
      }),
    )
  await expect.poll(beyond).toBeLessThanOrEqual(0)
})

it('writes the left hand alone on one bass staff, with its finger numbers', async () => {
  await i18n.changeLanguage('en')
  const { chord, placed, fingers } = viewChord({
    root: noteParam(note('C')),
    ...qualityParams('maj'),
    voicing: 'close',
    inversion: 0,
    hands: 'lh',
  })
  await render(
    <ChordStaff
      chords={[{ placed, fingers, symbol: writtenSymbol(chord) }]}
      at={0}
      onPick={nothing}
      onName={nothing}
      onAdd={nothing}
    />,
  )
  const sheet = page.getByRole('region').element()
  await expect
    .poll(() => sheet.querySelectorAll('g.note').length, { timeout: 8000 })
    .toBe(placed.lh.length)
  expect(sheet.querySelectorAll('g.measure g.staff')).toHaveLength(1)
  await expect
    .poll(() =>
      [...sheet.querySelectorAll('span.font-semibold')]
        .map((number) => number.textContent)
        .filter((text) => /^\d$/.test(text)),
    )
    .toEqual(['5', '3', '1'])
})

it('keeps a note on ledger lines clear of the chord name', async () => {
  await i18n.changeLanguage('en')
  const { chord, placed, fingers } = viewChord({
    root: noteParam(note('C')),
    triad: 'maj',
    size: 5,
    seventh: 'minor',
    colour: '11',
    voicing: 'close',
    inversion: 0,
    hands: 'lh',
  })
  await render(
    <ChordStaff
      chords={[{ placed, fingers, symbol: writtenSymbol(chord) }]}
      at={0}
      onPick={nothing}
      onName={nothing}
      onAdd={nothing}
    />,
  )
  const clearance = () => {
    const sheet = page.getByRole('region').element()
    const name = sheet.querySelector('[data-chord-name]')?.getBoundingClientRect()
    const heads = [...sheet.querySelectorAll('g.note .notehead')].map(
      (head) => head.getBoundingClientRect().top,
    )
    return name && heads.length > 0 ? Math.min(...heads) - name.bottom : null
  }
  const height = () => page.getByRole('region').element().getBoundingClientRect().height
  const waiting = height()
  await expect.poll(clearance, { timeout: 8000 }).toBeGreaterThanOrEqual(0)
  expect(Math.abs(height() - waiting)).toBeLessThanOrEqual(5)
})

it.each([
  { reduced: true, behavior: 'instant' },
  { reduced: false, behavior: 'smooth' },
])('brings the next chord into view, reduced motion $reduced: $behavior', async (each) => {
  await i18n.changeLanguage('en')
  const real = window.matchMedia.bind(window)
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
    const list = real(query)
    if (query === REDUCED_MOTION) Object.defineProperty(list, 'matches', { value: each.reduced })
    return list
  })
  const scrolled = vi.spyOn(Element.prototype, 'scrollTo')
  const { chord, placed, fingers } = viewChord({
    root: noteParam(note('C')),
    ...qualityParams('maj'),
    voicing: 'close',
    inversion: 0,
    hands: 'rh',
  })
  const shown = { placed, fingers, symbol: writtenSymbol(chord) }
  await render(
    <ChordStaff
      chords={[shown, shown, shown]}
      at={2}
      onPick={nothing}
      onName={nothing}
      onAdd={nothing}
    />,
  )
  await expect
    .poll(() => scrolled.mock.calls.at(-1)?.[0])
    .toMatchObject({ behavior: each.behavior })
})
