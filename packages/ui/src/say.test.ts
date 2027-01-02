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

  it('undoes once, however often it is pressed while it leaves', () => {
    const add = vi.spyOn(toast, 'add')
    const undo = vi.fn()
    sayUndo('Deleted', undo)
    const onClick = add.mock.calls.at(-1)?.[0].actionProps?.onClick
    if (onClick) for (let press = 0; press < 2; press++) Reflect.apply(onClick, undefined, [])
    expect(undo).toHaveBeenCalledOnce()
  })

  it('leaves once what it would undo has changed again', () => {
    const add = vi.spyOn(toast, 'add')
    const close = vi.spyOn(toast, 'close')
    let change = () => {}
    const stop = vi.fn()
    sayUndo('Deleted', vi.fn(), (changed) => {
      change = changed
      return stop
    })
    const shown: unknown = add.mock.results.at(-1)?.value
    close.mockClear()
    change()
    expect(close).toHaveBeenCalledExactlyOnceWith(shown)
    expect(stop).toHaveBeenCalledOnce()
  })

  it('does not take its own undo for another change', () => {
    const add = vi.spyOn(toast, 'add')
    let change = () => {}
    const stop = vi.fn(() => {
      change = () => {}
    })
    const undo = vi.fn(() => change())
    sayUndo('Deleted', undo, (changed) => {
      change = changed
      return stop
    })
    const [shown] = add.mock.calls.at(-1) ?? []
    const close = vi.spyOn(toast, 'close')
    const onClick = shown?.actionProps?.onClick
    if (onClick) Reflect.apply(onClick, undefined, [])
    expect(undo).toHaveBeenCalledOnce()
    expect(stop).toHaveBeenCalledOnce()
    expect(close).toHaveBeenCalledOnce()
  })

  it('leaves when its undo fails, and gives its place to no later line', () => {
    const add = vi.spyOn(toast, 'add')
    const close = vi.spyOn(toast, 'close')
    sayUndo('Deleted', () => {
      throw new Error('Gone')
    })
    const failed: unknown = add.mock.results.at(-1)?.value
    const onClick = add.mock.calls.at(-1)?.[0].actionProps?.onClick
    close.mockClear()
    expect(() => onClick && Reflect.apply(onClick, undefined, [])).toThrow('Gone')
    expect(close).toHaveBeenCalledExactlyOnceWith(failed)
    sayWhile('Exporting…')
    expect(add.mock.calls.at(-1)?.[0].id).toBeUndefined()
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
