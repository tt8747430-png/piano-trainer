import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { readDraft } from '@/entities/piece'
import {
  createEditorStore,
  lassoTarget,
  ScoreEditorContext,
  stillEditor,
} from '@/features/edit-score'
import { allLocalesReady } from '@/shared/i18n'
import { TICKS_PER_BEAT } from '@piano/music'
import { callOffPress, elementIn } from '@piano/ui/lib'
import '@/styles/index.css'
import { LassoLayer } from './LassoLayer'

await allLocalesReady()

it.each([
  ['chooses what it was drawn round', 'let go', true, [[false]]],
  ['chooses nothing and stays on', 'called off', false, []],
] as const)('%s when the lasso is %s', async (_, end, chooses, turned) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'C3/4' },
    }),
    () => undefined,
  )
  const still = stillEditor(store, { field: null, openField: () => undefined })
  const setLasso = vi.fn()
  const { container } = await render(
    <ScoreEditorContext value={{ ...still, view: { ...still.view, lasso: true, setLasso } }}>
      <div
        ref={lassoTarget(() => [
          { tick: 0, layer: 'rh' },
          { tick: TICKS_PER_BEAT, layer: 'rh' },
        ])}
        style={{ position: 'fixed', inset: 0 }}
      />
      <div style={{ position: 'fixed', inset: 0 }}>
        <LassoLayer />
      </div>
    </ScoreEditorContext>,
  )
  const layer = elementIn(container, '[data-slot=lasso-layer]', HTMLElement)
  const at = (type: string, clientX: number) =>
    layer?.dispatchEvent(
      new PointerEvent(type, { bubbles: true, pointerId: 7, clientX, clientY: clientX }),
    )
  at('pointerdown', 10)
  at('pointermove', 200)
  if (end === 'let go') at('pointerup', 200)
  else callOffPress(window, 7)
  expect(store.getState().selection !== null).toBe(chooses)
  expect(setLasso.mock.calls).toEqual(turned)
  await expect.poll(() => layer?.childElementCount).toBe(0)
})
