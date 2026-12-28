import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { C_MAJOR, keyParam } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { NotesExample } from './NotesExample'

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const renderExample = (notes: string, width: number) =>
  render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <div style={{ width }}>
          <NotesExample
            notes={notes}
            clef="treble"
            meter="4/4"
            keyParam={keyParam(C_MAJOR)}
            onShow={() => undefined}
          />
        </div>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )

it('lets every bar be played when each fills a line of its own', async () => {
  await page.viewport(402, 874)
  const bar = 'C4/8 D4/8 E4/8 F4/8 G4/8 F4/8 E4/8 D4/8'
  await renderExample(`${bar} ${bar}`, 370)
  const second = page.getByRole('button', { name: 'Play bar 2' })
  await expect.element(second, { timeout: 10_000 }).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Play bar 1' })).toBeVisible()
})

it('puts a spot behind the note the pointer is on, with no tip and the ink as it was', async () => {
  const { container } = await renderExample('C4/4 D4/4 E4/4 F4/4', 600)
  const note = page.getByRole('button', { name: 'Play D' })
  await expect.element(note, { timeout: 10_000 }).toBeVisible()
  await note.hover()
  await expect.poll(() => container.querySelectorAll('[data-pointed]').length).toBe(1)
  const colours = [...container.querySelectorAll('g.note')].map((n) => getComputedStyle(n).color)
  expect(new Set(colours).size).toBe(1)
  expect(note.element().hasAttribute('data-own-tip')).toBe(true)
})
