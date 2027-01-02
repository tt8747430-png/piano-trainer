import { act } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { readDraft, type Draft } from '@/entities/piece'
import { useDraftLetGo } from './use-draft-let-go'

const pointer = (type: string) =>
  act(async () => {
    window.dispatchEvent(new PointerEvent(type, { pointerId: 7, bubbles: true }))
  })

const written = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh: 'C5/4', lh: 'C3/4' },
})

it('keeps the lines as they stand while a note is dragged, and lays them out once it is let go', async () => {
  const { result, rerender } = await renderHook((draft: Draft = written) => useDraftLetGo(draft))
  const raised = { ...written, tempo: 91 }
  await pointer('pointerdown')
  await rerender(raised)
  expect(result.current).toBe(written)
  await pointer('pointerup')
  await expect.poll(() => result.current).toBe(raised)
})

it('follows at once when bars come or go, and when nothing is held', async () => {
  const { result, rerender } = await renderHook((draft: Draft = written) => useDraftLetGo(draft))
  const typed = { ...written, tempo: 92 }
  await rerender(typed)
  expect(result.current).toBe(typed)
  await pointer('pointerdown')
  const longer = { ...typed, sections: [...typed.sections] }
  await rerender(longer)
  expect(result.current).toBe(longer)
  await pointer('pointerup')
})
