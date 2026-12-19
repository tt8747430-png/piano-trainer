import { afterEach, describe, expect, it, vi } from 'vitest'
import { toast } from './primitives/toast'
import { sayUndo } from './say'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('sayUndo', () => {
  it('says the line with Undo, which runs the undo', () => {
    const add = vi.spyOn(toast, 'add')
    const undo = vi.fn()
    sayUndo('Deleted', undo)
    const [shown] = add.mock.calls.at(-1) ?? []
    expect(shown?.title).toBe('Deleted')
    expect(shown?.timeout).toBe(6000)
    const onClick = shown?.actionProps?.onClick
    if (onClick) Reflect.apply(onClick, undefined, [])
    expect(undo).toHaveBeenCalledOnce()
  })

  it('says nothing when nothing was removed', () => {
    const add = vi.spyOn(toast, 'add')
    sayUndo('Deleted', null)
    sayUndo('Deleted', undefined)
    expect(add).not.toHaveBeenCalled()
  })
})
