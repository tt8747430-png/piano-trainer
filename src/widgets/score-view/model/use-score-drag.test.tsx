import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { LongPressOver } from './long-press-over'
import { createEditorStore, type EditorStore } from '@/features/edit-score'
import { readDraft } from '@/entities/piece'
import { callOffPress } from '@piano/ui/lib'
import { editsSince, EditsTakenBack } from './taken-back'
import { useScoreDrag } from './use-score-drag'

function Thing({ onMove }: { onMove: () => void }) {
  const drag = useScoreDrag()
  return <button onPointerDown={(event) => drag(event, { move: onMove })}>Thing</button>
}

const move = (clientX: number, clientY: number) =>
  window.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY }))

it('calls the long press off once the thing has moved, not at a resting finger’s tremble', async () => {
  const over = vi.fn()
  const moved = vi.fn()
  const screen = await render(
    <LongPressOver value={over}>
      <Thing onMove={moved} />
    </LongPressOver>,
  )
  screen
    .getByText('Thing')
    .element()
    .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 50, clientY: 50 }))
  move(52, 51)
  expect(moved).toHaveBeenCalledOnce()
  expect(over).not.toHaveBeenCalled()
  move(50, 45)
  move(50, 40)
  expect(over).toHaveBeenCalledOnce()
  window.dispatchEvent(new PointerEvent('pointerup'))
})

const song = () =>
  createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/4', lh: 'C3/4' },
    }),
    () => undefined,
  )

function Note({ store }: { store: EditorStore }) {
  const drag = useScoreDrag()
  return (
    <button
      onPointerDown={(event) => {
        let joins = false
        drag(event, {
          move: () => {
            store.dispatch({ type: 'step', steps: 1, joins })
            joins = true
          },
        })
      }}
    >
      Note
    </button>
  )
}

it.each([
  ['a second finger', () => callOffPress(window, 7)],
  ['Escape', () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))],
])('takes the whole drag back when %s calls it off', async (_, callOff) => {
  const store = song()
  store.dispatch({ type: 'step', steps: 2 })
  store.dispatch({ type: 'undo' })
  const before = store.getState()
  const screen = await render(
    <EditsTakenBack value={() => editsSince(store)}>
      <Note store={store} />
    </EditsTakenBack>,
  )
  screen
    .getByText('Note')
    .element()
    .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 7 }))
  const pull = () => window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 7 }))
  pull()
  pull()
  expect(store.getState().draft).not.toBe(before.draft)
  callOff()
  pull()
  const { draft, past, future } = store.getState()
  expect({ draft, past, future }).toEqual({
    draft: before.draft,
    past: before.past,
    future: before.future,
  })
})
