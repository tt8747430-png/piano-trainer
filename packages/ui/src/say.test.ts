import { afterEach, describe, expect, it, vi } from 'vitest'
import { toast } from './primitives/toast'
import { say, sayUndo, sayWhile } from './say'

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
    expect(shown?.timeout).toBe(10_000)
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

describe('say', () => {
  it('ends the waiting line it takes the place of', () => {
    const add = vi.spyOn(toast, 'add')
    sayWhile('Exporting…')
    const waiting: unknown = add.mock.results.at(-1)?.value
    say('Exported')
    const [shown] = add.mock.calls.at(-1) ?? []
    expect(shown?.id).toBe(waiting)
    expect(shown?.type).toBe('said')
    expect(shown?.timeout).toBe(6000)
  })
})
