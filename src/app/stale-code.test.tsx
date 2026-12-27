import { afterEach, describe, expect, it, vi } from 'vitest'
import { reloadOnStaleCode } from './stale-code'

const cleanUp: (() => void)[] = []
afterEach(() => {
  for (const each of cleanUp.splice(0)) each()
})

function openPage(kept: Pick<Storage, 'getItem' | 'setItem'> = memory()) {
  const root = document.createElement('div')
  document.body.append(root)
  cleanUp.push(() => root.remove())
  const reload = vi.fn()
  const renew = vi.fn((then: () => void) => then())
  let time = 1_000_000
  reloadOnStaleCode(
    {
      addEventListener: (type, listener, capture) => root.addEventListener(type, listener, capture),
      sessionStorage: kept,
      location: { reload },
    },
    renew,
    () => time,
  )
  const fail = (type: string) => {
    const script = document.createElement('script')
    script.type = type
    root.append(script)
    script.dispatchEvent(new Event('error'))
  }
  return {
    reload,
    renew,
    fail,
    failChunk: () => root.dispatchEvent(new Event('vite:preloadError', { cancelable: true })),
    wait: (ms: number) => {
      time += ms
    },
  }
}

function memory(): Pick<Storage, 'getItem' | 'setItem'> {
  const kept = new Map<string, string>()
  return {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => void kept.set(key, value),
  }
}

describe('code that will not load', () => {
  it('reloads the page when the app’s own script fails, so no one is left on an empty page', () => {
    const page = openPage()
    page.fail('module')
    expect(page.reload).toHaveBeenCalledOnce()
  })

  it('reloads the page when a screen’s script fails', () => {
    const page = openPage()
    expect(page.failChunk()).toBe(false)
    expect(page.renew).toHaveBeenCalledOnce()
    expect(page.reload).toHaveBeenCalledOnce()
  })

  it('reloads once a minute at most, so a page that keeps failing does not loop', () => {
    const page = openPage()
    page.fail('module')
    page.fail('module')
    expect(page.failChunk()).toBe(true)
    expect(page.reload).toHaveBeenCalledOnce()
    page.wait(60_000)
    page.fail('module')
    expect(page.reload).toHaveBeenCalledTimes(2)
  })

  it('leaves the page alone when another script fails, such as the visit counter', () => {
    const page = openPage()
    page.fail('text/javascript')
    expect(page.reload).not.toHaveBeenCalled()
  })

  it('does not reload where nothing can be kept, since it could not tell a loop', () => {
    const refuse = () => {
      throw new DOMException('denied', 'SecurityError')
    }
    const page = openPage({ getItem: refuse, setItem: refuse })
    page.fail('module')
    expect(page.reload).not.toHaveBeenCalled()
  })
})
