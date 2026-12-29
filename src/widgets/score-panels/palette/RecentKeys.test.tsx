import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { barTicks } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createEditorStore, ScoreEditorContext, stillEditor } from '@/features/edit-score'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { markId, swingFace } from './faces/mark-faces'
import { RecentKeys } from './RecentKeys'

await allLocalesReady()

const SAVED = ['score/tie', 'dynamic:mf', 'a-tool-of-old', 'score/bold', 'score/value-half']

async function drawn(layer: 'rh' | 'chords', paletteRecent = SAVED) {
  const settings = createSettingsStore()
  settings.setState({ paletteRecent })
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
      hands: { rh: 'E5/2 D5/2 | C5/1', lh: 'C3/1 | -' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: barTicks('4/4'), layer })
  const still = stillEditor(store)
  const run = vi.fn(() => true)
  await render(
    <SettingsStoreProvider store={settings}>
      <ScoreEditorContext value={{ ...still, actions: { ...still.actions, run } }}>
        <RecentKeys />
      </ScoreEditorContext>
    </SettingsStoreProvider>,
  )
  return { settings, run }
}

const names = () =>
  page
    .getByRole('button')
    .elements()
    .map((key) => key.getAttribute('aria-label'))

it('draws the saved tools alone, in their order, and skips an unknown one', async () => {
  await drawn('rh')
  expect(names()).toEqual(['Tie', 'Mezzo-forte', 'Bold text', 'Half note'])
})

it('tells a qualified dynamic from a plain one, and one swing from another', async () => {
  const swing = markId(swingFace('sixteenths', 'light').mark)
  await drawn('rh', ['dynamic:f', 'dynamic:f:poco', swing])
  expect(names()).toEqual(['Forte', 'Forte, poco', 'Swing sixteenths: Light'])
})

it('runs the pressed tool and leaves the row as it was', async () => {
  const { settings, run } = await drawn('rh')
  await page.getByRole('button', { name: 'Half note' }).click()
  expect(run).toHaveBeenCalledWith('score/value-half', expect.anything())
  await page.getByRole('button', { name: 'Mezzo-forte' }).click()
  await expect
    .element(page.getByRole('button', { name: 'Mezzo-forte' }))
    .toHaveAttribute('aria-pressed', 'true')
  expect(settings.getState().paletteRecent).toEqual(SAVED)
})

it('keeps a mark waiting where there is no note to put it on', async () => {
  await drawn('chords')
  await expect.element(page.getByRole('button', { name: 'Mezzo-forte' })).toBeDisabled()
  await expect.element(page.getByRole('button', { name: 'Half note' })).toBeEnabled()
})
