import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { qualityParams } from '@/shared/lib'
import { note, noteParam, writtenSymbol } from '@piano/music'
import '@/styles/index.css'
import { viewChord } from '../model/chord-view'
import { ChordStaff } from './ChordStaff'

await allLocalesReady()

const nothing = () => undefined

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
