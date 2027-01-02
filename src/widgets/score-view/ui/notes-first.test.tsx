import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { CHOOSE_AT_HOOK } from '@piano/ui'
import { type Marked, type ScoreLayout } from '@piano/ui/score'
import { NotesFirst } from './NotesFirst'

const layout: ScoreLayout = {
  width: 200,
  height: 100,
  staffTop: 40,
  staffBottom: 72,
  staves: { treble: { top: 40, bottom: 72 } },
  measures: [{ startTick: 0, ticks: 1, x: 0, width: 200, notes: 20 }],
  heads: [
    {
      id: 'n1',
      staff: 'treble',
      tick: 0,
      index: 0,
      voice: 1,
      left: 50,
      right: 60,
      top: 50,
      bottom: 58,
    },
  ],
  onsets: [],
}
const WHOLE = { position: 'absolute', left: 0, top: 0, width: 200, height: 100 } as const

async function sheet(pressed = false, marks: ScoreLayout['marks'] = [], slot = 'mark-target') {
  const bar = vi.fn()
  const mark = vi.fn()
  const { container } = await render(
    <div style={{ position: 'relative', width: 200, height: 100 }} data-testid="sheet">
      <NotesFirst layout={{ ...layout, marks }}>
        <button
          type="button"
          aria-label="Bar 1"
          {...CHOOSE_AT_HOOK.on(0)}
          style={WHOLE}
          onClick={(event) => bar(event.shiftKey)}
        />
        <button
          type="button"
          aria-label="Tie"
          data-slot={slot}
          aria-pressed={pressed}
          style={WHOLE}
          onPointerDown={mark}
        />
      </NotesFirst>
    </div>,
  )
  const box = container.querySelector('[data-testid=sheet]')?.getBoundingClientRect()
  const tie = container.querySelector(`[data-slot=${slot}]`)
  const tap = (x: number, y: number, pointerType = 'touch', shiftKey = false) => {
    const at = {
      clientX: (box?.left ?? 0) + x,
      clientY: (box?.top ?? 0) + y,
      shiftKey,
      bubbles: true,
    }
    tie?.dispatchEvent(new PointerEvent('pointerdown', { ...at, pointerType, buttons: 1 }))
    tie?.dispatchEvent(new PointerEvent('pointerup', { ...at, pointerType }))
    tie?.dispatchEvent(new MouseEvent('click', { ...at, detail: 1 }))
  }
  return { bar, mark, tap }
}

it('gives a finger on a notehead the note, not the tie drawn over it', async () => {
  const { bar, mark, tap } = await sheet()
  tap(55, 54)
  expect(bar).toHaveBeenCalledOnce()
  expect(mark).not.toHaveBeenCalled()
})

it('gives a finger beside the notehead the tie', async () => {
  const { bar, mark, tap } = await sheet()
  tap(120, 54)
  expect(mark).toHaveBeenCalledOnce()
  expect(bar).not.toHaveBeenCalled()
})

it('gives a finger on a dot close over the notehead the dot, and on the notehead the note', async () => {
  const dot: Marked = {
    id: 'dot',
    kind: 'staccato',
    staff: 'treble',
    tick: 0,
    left: 53,
    right: 56,
    top: 44,
    bottom: 47,
  }
  const { bar, mark, tap } = await sheet(false, [dot])
  tap(55, 46)
  expect(mark).toHaveBeenCalledOnce()
  expect(bar).not.toHaveBeenCalled()
  tap(55, 51)
  expect(mark).toHaveBeenCalledOnce()
  expect(bar).toHaveBeenCalledOnce()
})

it('leaves a chosen tie its taps, and a mouse its aim', async () => {
  const chosen = await sheet(true)
  chosen.tap(55, 54)
  expect(chosen.mark).toHaveBeenCalledOnce()
  const tie = { id: 'tie', kind: 'tie', staff: 'treble', tick: 0 } as const
  const aimed = await sheet(false, [{ ...tie, left: 50, right: 90, top: 44, bottom: 60 }])
  aimed.tap(55, 54, 'mouse')
  expect(aimed.mark).toHaveBeenCalledOnce()
})

it('gives a mouse on the notehead the note, also under a chosen dot, and keeps Shift', async () => {
  const dot: Marked = {
    id: 'dot',
    kind: 'staccato',
    staff: 'treble',
    tick: 0,
    left: 53,
    right: 56,
    top: 44,
    bottom: 47,
  }
  const { bar, mark, tap } = await sheet(true, [dot])
  tap(55, 45, 'mouse')
  tap(55, 49, 'mouse')
  expect(mark).toHaveBeenCalledTimes(2)
  expect(bar).not.toHaveBeenCalled()
  tap(55, 54, 'mouse', true)
  expect(mark).toHaveBeenCalledTimes(2)
  expect(bar).toHaveBeenCalledExactlyOnceWith(true)
})

it('gives a mouse a low notehead, not the handle between the staves over it', async () => {
  const { bar, mark, tap } = await sheet(false, [], 'staff-gap')
  tap(55, 54, 'mouse')
  expect(bar).toHaveBeenCalledOnce()
  expect(mark).not.toHaveBeenCalled()
  tap(120, 54, 'mouse')
  expect(mark).toHaveBeenCalledOnce()
  expect(bar).toHaveBeenCalledOnce()
})

it('gives a press on a chosen notehead to its grip, so the note can be dragged', async () => {
  const grab = vi.fn()
  const chord = vi.fn()
  const { container } = await render(
    <div style={{ position: 'relative', width: 200, height: 100 }} data-testid="sheet">
      <NotesFirst layout={layout}>
        <button
          type="button"
          aria-label="Chord"
          data-slot="chord-target"
          style={WHOLE}
          onPointerDown={chord}
        />
        <div
          data-slot="note-grip"
          style={{ position: 'absolute', left: 46, top: 46, width: 18, height: 16 }}
          onPointerDown={(event) => grab(event.pointerId, event.clientX)}
        />
      </NotesFirst>
    </div>,
  )
  const box = container.querySelector('[data-testid=sheet]')?.getBoundingClientRect()
  const clientX = (box?.left ?? 0) + 55
  const clientY = (box?.top ?? 0) + 54
  container.querySelector('[data-slot=chord-target]')?.dispatchEvent(
    new PointerEvent('pointerdown', {
      clientX,
      clientY,
      pointerId: 7,
      pointerType: 'touch',
      buttons: 1,
      bubbles: true,
    }),
  )
  expect(grab).toHaveBeenCalledExactlyOnceWith(7, clientX)
  expect(chord).not.toHaveBeenCalled()
})

it('passes a tap on a slur’s handle to the note under it, and leaves the handle its drags', async () => {
  const bar = vi.fn()
  const grab = vi.fn()
  const { container } = await render(
    <div style={{ position: 'relative', width: 200, height: 100 }} data-testid="sheet">
      <NotesFirst layout={layout}>
        <button
          type="button"
          aria-label="Bar 1"
          {...CHOOSE_AT_HOOK.on(0)}
          style={WHOLE}
          onClick={bar}
        />
        <span data-slot="mark-end" style={WHOLE} onPointerDown={grab} />
      </NotesFirst>
    </div>,
  )
  const box = container.querySelector('[data-testid=sheet]')?.getBoundingClientRect()
  const press = (to: number) => {
    const end = container.querySelector('[data-slot=mark-end]')
    const at = { clientX: (box?.left ?? 0) + 55, clientY: (box?.top ?? 0) + 54, bubbles: true }
    end?.dispatchEvent(new PointerEvent('pointerdown', { ...at, pointerType: 'touch', buttons: 1 }))
    end?.dispatchEvent(
      new PointerEvent('pointerup', { ...at, clientX: at.clientX + to, pointerType: 'touch' }),
    )
  }
  press(40)
  expect(grab).toHaveBeenCalledOnce()
  expect(bar).not.toHaveBeenCalled()
  press(0)
  expect(grab).toHaveBeenCalledTimes(2)
  expect(bar).toHaveBeenCalledOnce()
})

it('gives a finger on a rest the rest, and nearer the dot beside it the dot', async () => {
  const rest = vi.fn()
  const dot = vi.fn()
  const marks: Marked[] = [
    {
      id: 'dot',
      kind: 'staccato',
      staff: 'treble',
      tick: 0,
      left: 140,
      right: 143,
      top: 44,
      bottom: 47,
    },
  ]
  const { container } = await render(
    <div style={{ position: 'relative', width: 200, height: 100 }} data-testid="sheet">
      <NotesFirst layout={{ ...layout, marks }}>
        <button
          type="button"
          aria-label="Rest"
          data-slot="rest-target"
          style={{ position: 'absolute', left: 120, top: 40, width: 9, height: 12 }}
          onClick={rest}
        />
        <button
          type="button"
          aria-label="Dot"
          data-slot="mark-target"
          style={WHOLE}
          onPointerDown={dot}
        />
      </NotesFirst>
    </div>,
  )
  const box = container.querySelector('[data-testid=sheet]')?.getBoundingClientRect()
  const tap = (x: number) => {
    const target = container.querySelector('[data-slot=mark-target]')
    const at = {
      clientX: (box?.left ?? 0) + x,
      clientY: (box?.top ?? 0) + 46,
      pointerType: 'touch',
      bubbles: true,
    }
    target?.dispatchEvent(new PointerEvent('pointerdown', { ...at, buttons: 1 }))
    target?.dispatchEvent(new PointerEvent('pointerup', at))
    target?.dispatchEvent(new MouseEvent('click', { ...at, detail: 1 }))
  }
  tap(124)
  expect(rest).toHaveBeenCalledOnce()
  expect(dot).not.toHaveBeenCalled()
  tap(138)
  expect(rest).toHaveBeenCalledOnce()
  expect(dot).toHaveBeenCalledOnce()
})

it('gives a mouse the handle on its square, and the notehead beside the square', async () => {
  const bar = vi.fn()
  const handle = vi.fn()
  const { container } = await render(
    <div style={{ position: 'relative', width: 200, height: 100 }} data-testid="sheet">
      <NotesFirst layout={layout}>
        <button type="button" {...CHOOSE_AT_HOOK.on(0)} style={WHOLE} onClick={bar} />
        <span
          data-slot="mark-end"
          onPointerDown={handle}
          style={{ position: 'absolute', left: 47, top: 38, width: 16, height: 16 }}
        >
          <i
            data-slot="drag-handle"
            style={{ position: 'absolute', left: 4, top: 4, width: 8, height: 8 }}
          />
        </span>
      </NotesFirst>
    </div>,
  )
  const box = container.querySelector('[data-testid=sheet]')?.getBoundingClientRect()
  const press = (x: number, y: number) => {
    const at = {
      clientX: (box?.left ?? 0) + x,
      clientY: (box?.top ?? 0) + y,
      pointerType: 'mouse',
      bubbles: true,
    }
    const end = container.querySelector('[data-slot=mark-end]')
    end?.dispatchEvent(new PointerEvent('pointerdown', at))
    end?.dispatchEvent(new PointerEvent('pointerup', at))
  }
  press(55, 46)
  expect(handle).toHaveBeenCalledOnce()
  press(55, 53)
  expect(handle).toHaveBeenCalledOnce()
  expect(bar).toHaveBeenCalledOnce()
})
