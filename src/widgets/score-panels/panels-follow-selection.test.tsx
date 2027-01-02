import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type LayoutRef } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import {
  createEditorStore,
  ScoreEditorContext,
  stillEditor,
  type EditorAction,
} from '@/features/edit-score'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { GoToBar } from './dialogs/GoToBar'
import { TransformScaleDialog } from './dialogs/TransformScaleDialog'
import { LayoutEditContext, useLayoutEditOf } from './layout/layout-edit'
import { PagesSection } from './layout/PageSections'
import { DynamicKeys } from './palette/MarkKeys'
import { SelectionCard } from './properties/SelectionCard'
import { PaletteReason } from './palette/PaletteReason'
import { useState, type ReactNode } from 'react'

await allLocalesReady()

async function drawn(
  part: ReactNode,
  actions: readonly EditorAction[],
  lines = ['{verse} C F'],
  goToBar: (bar: number) => void = () => {},
) {
  const bars = lines.join(' ').match(/ [A-G]/g)?.length ?? 2
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines,
      hands: {
        rh: `E5/2 D5/2 | C5/4${' | -'.repeat(bars - 2)}`,
        lh: `C3/4${' | -'.repeat(bars - 1)}`,
      },
    }),
    () => undefined,
  )
  actions.forEach((action) => store.dispatch(action))
  const still = stillEditor(store)
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ScoreEditorContext
        value={{
          ...still,
          actions: { ...still.actions, goToBar },
          view: { ...still.view, goingTo: true },
        }}
      >
        {part}
      </ScoreEditorContext>
    </SettingsStoreProvider>,
  )
  return store
}

const at = (beat: number, extend = false): EditorAction => ({
  type: 'place',
  tick: beat * TICKS_PER_BEAT,
  layer: 'rh',
  extend,
})

it('a word put on a chosen dynamic does not wait for the next one written', async () => {
  const store = await drawn(<DynamicKeys />, [
    at(0),
    { type: 'mark', mark: { kind: 'dynamic', dynamic: 'f' } },
  ])
  const subito = page.getByRole('button', { name: 'sub.' })
  await subito.click()
  await expect.element(subito).toHaveAttribute('aria-pressed', 'true')
  store.dispatch(at(2))
  await expect.element(subito).toHaveAttribute('aria-pressed', 'false')
  await subito.click()
  await page.getByRole('button', { name: 'Piano, sub.', exact: true }).click()
  expect(store.getState().draft.hands.rh.map((n) => n.marks)).toEqual([
    { dynamic: 'f', dynamicQualifier: 'subito' },
    { dynamic: 'p', dynamicQualifier: 'subito' },
    undefined,
  ])
})

it('articulations can be pressed for the note just written', async () => {
  await drawn(
    <>
      <p>open</p>
      <PaletteReason category="articulations" />
    </>,
    [at(4), { type: 'key', key: midi(67), time: 0 }],
  )
  await expect.element(page.getByText('open')).toBeVisible()
  await expect.element(page.getByText('Select one or more notes first.')).not.toBeInTheDocument()
})

it('goes to any bar that is printed, also when the numbers start again', async () => {
  const went: number[] = []
  await drawn(<GoToBar />, [at(12), { type: 'barNumber', number: 1 }], ['{verse} C F G C'], (bar) =>
    went.push(bar),
  )
  const field = page.getByRole('textbox')
  await field.fill('3')
  field.element().closest('form')?.requestSubmit()
  expect(went).toEqual([3])
})

it('offers the key where the chosen notes begin', async () => {
  await drawn(
    <TransformScaleDialog onClose={() => {}} />,
    [at(0), at(4, true)],
    ['{verse} C {key=D} F'],
  )
  await expect.element(page.getByRole('button', { name: 'C, From: root' })).toBeVisible()
})

it('names every staff the chosen notes are on', async () => {
  await drawn(<SelectionCard />, [
    at(0),
    { type: 'place', tick: 2 * TICKS_PER_BEAT, layer: 'lh', extend: true },
  ])
  await expect.element(page.getByText(/^Upper staff, Lower staff · /)).toBeVisible()
})

it('says the length of a note in an unusual tuplet', async () => {
  await drawn(<SelectionCard />, [
    at(0),
    at(0, true),
    { type: 'tuplet', num: 10, numbase: 8, value: 32 },
  ])
  await expect.element(page.getByText(/^E5, .*10-tuplet/)).toBeVisible()
})

function PagesOfTwoLayouts() {
  const [of, setOf] = useState<LayoutRef>('score')
  return (
    <LayoutEditContext value={useLayoutEditOf(of)}>
      <button onClick={() => setOf('custom:c1')}>other layout</button>
      <PagesSection />
    </LayoutEditContext>
  )
}

it('opens another layout at its first page', async () => {
  await drawn(<PagesOfTwoLayouts />, [
    { type: 'customLayout', edit: { kind: 'add', name: 'Large print', players: [] } },
  ])
  const pageShown = page.getByRole('textbox', { name: 'Page', exact: true })
  await page.getByRole('button', { name: 'Page after' }).click()
  await expect.element(pageShown).toHaveValue('2')
  await page.getByRole('button', { name: 'other layout' }).click()
  await expect.element(pageShown).toHaveValue('1')
})
