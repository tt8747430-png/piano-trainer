import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { C_MAJOR } from '@piano/music'
import { voicingsMusic } from '@/shared/lib/schedule'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { writtenLine } from '../model/example-sounds'
import { WrittenMusic } from './WrittenMusic'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const renderMusic = (notes: string, width: number) =>
  render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <div style={{ width }}>
          <WrittenMusic
            music={writtenLine({ notes, clef: 'treble', meter: '4/4', key: C_MAJOR })}
            tempo={72}
          />
        </div>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )

it('lets every bar be played when each fills a line of its own', async () => {
  await page.viewport(402, 874)
  const bar = 'C4/8 D4/8 E4/8 F4/8 G4/8 F4/8 E4/8 D4/8'
  await renderMusic(`${bar} ${bar}`, 370)
  const second = page.getByRole('button', { name: 'Play bar 2' })
  await expect.element(second, { timeout: 10_000 }).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Play bar 1' })).toBeVisible()
})

it('puts a spot behind the note the pointer is on, with no tip and the ink as it was', async () => {
  const { container } = await renderMusic('C4/4 D4/4 E4/4 F4/4', 600)
  const note = page.getByRole('button', { name: 'Play D' })
  await expect.element(note, { timeout: 10_000 }).toBeVisible()
  await note.hover()
  await expect.poll(() => container.querySelectorAll('[data-lit]').length).toBe(1)
  const colours = [...container.querySelectorAll('g.note')].map((n) => getComputedStyle(n).color)
  expect(new Set(colours).size).toBe(1)
  expect(note.element().hasAttribute('data-own-tip')).toBe(true)
})

it('keeps the ink of a note that is pressed, with the spot behind it while it sounds', async () => {
  const { container } = await renderMusic('C4/1 D4/1', 600)
  const note = page.getByRole('button', { name: 'Play D' })
  await expect.element(note, { timeout: 10_000 }).toBeVisible()
  await note.click()
  await expect.element(note).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Play bar 1' }).hover()
  expect(container.querySelectorAll('[data-lit]').length).toBe(1)
  const colours = [...container.querySelectorAll('g.note')].map((n) => getComputedStyle(n).color)
  expect(new Set(colours).size).toBe(1)
})

it('writes the chord names in the ink of the block they stand in', async () => {
  const music = voicingsMusic([{ symbol: 'G7', hands: 'G2 | D4 F4 B4' }], C_MAJOR)
  const { container } = await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <div style={{ width: 500, '--ground-ink': 'rgb(250, 250, 250)' }}>
          <WrittenMusic music={music} tempo={72} />
        </div>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const ink = () => {
    const name = [...container.querySelectorAll('button')].find((each) =>
      each.textContent.includes('G7'),
    )
    return name ? getComputedStyle(name).color : null
  }
  await expect.poll(ink, { timeout: 8000 }).toBe('rgb(250, 250, 250)')
})

it('keeps the arrow keys to itself on its last note too', async () => {
  const passed: string[] = []
  const listen = (event: KeyboardEvent) => {
    if (!event.defaultPrevented) passed.push(event.key)
  }
  window.addEventListener('keydown', listen)
  await renderMusic('C4/2 D4/2', 600)
  const first = page.getByRole('button', { name: 'Play C' })
  const last = page.getByRole('button', { name: 'Play D' })
  await expect.element(last, { timeout: 10_000 }).toBeVisible()
  const element = first.element()
  if (element instanceof HTMLElement) element.focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(last).toHaveFocus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(last).toHaveFocus()
  window.removeEventListener('keydown', listen)
  expect(passed).toEqual([])
})
