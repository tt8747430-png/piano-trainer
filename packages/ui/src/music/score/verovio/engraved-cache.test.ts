import { describe, expect, it } from 'vitest'
import { engravedCache } from './engraved-cache'

describe('the engraved systems cache', () => {
  it('engraves a system once and serves the same drawing again', async () => {
    let runs = 0
    const cache = engravedCache(1000)
    const draw = () => {
      runs += 1
      return Promise.resolve(['<svg/>'])
    }
    expect(await cache('mei-a', draw)).toEqual(['<svg/>'])
    expect(await cache('mei-a', draw)).toEqual(['<svg/>'])
    expect(runs).toBe(1)
  })

  it('shares one engraving between two asks that come before it is done', async () => {
    let runs = 0
    const cache = engravedCache(1000)
    const draw = () => {
      runs += 1
      return new Promise<string[]>((done) => setTimeout(() => done(['<svg/>']), 5))
    }
    await Promise.all([cache('mei-a', draw), cache('mei-a', draw)])
    expect(runs).toBe(1)
  })

  it('forgets the least recently used drawings when it holds more than its size', async () => {
    let runs = 0
    const cache = engravedCache(30)
    const draw = (svg: string) => () => {
      runs += 1
      return Promise.resolve([svg])
    }
    await cache('a', draw('x'.repeat(12)))
    await cache('b', draw('y'.repeat(12)))
    await cache('a', draw('x'.repeat(12)))
    await cache('c', draw('z'.repeat(12)))
    await cache('a', draw('x'.repeat(12)))
    expect(runs).toBe(3)
    await cache('b', draw('y'.repeat(12)))
    expect(runs).toBe(4)
  })

  it('does not keep a failed engraving', async () => {
    let runs = 0
    const cache = engravedCache(1000)
    const failing = () => {
      runs += 1
      return Promise.reject(new Error('no'))
    }
    await expect(cache('a', failing)).rejects.toThrow('no')
    await expect(cache('a', failing)).rejects.toThrow('no')
    expect(runs).toBe(2)
  })

  it('gives up a drawing only once everyone who asked for it has left', async () => {
    const cache = engravedCache(1000)
    const [first, second] = [new AbortController(), new AbortController()]
    let wanted = () => false
    let finish: (pages: string[]) => void = () => undefined
    const draw = (still: () => boolean) => {
      wanted = still
      return new Promise<string[]>((done) => {
        finish = done
      })
    }
    void cache('mei-a', draw, first.signal)
    const shared = cache('mei-a', draw, second.signal)
    first.abort()
    expect(wanted()).toBe(true)
    finish(['<svg/>'])
    expect(await shared).toEqual(['<svg/>'])
    const left = new AbortController()
    void cache('mei-b', draw, left.signal)
    left.abort()
    expect(wanted()).toBe(false)
    const again = cache('mei-b', () => Promise.resolve(['<svg id="again"/>']))
    expect(await again).toEqual(['<svg id="again"/>'])
  })
})
