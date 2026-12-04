import { VerovioToolkit } from 'verovio/esm'
import { describe, expect, it, vi } from 'vitest'
import { loadToolkit } from './toolkit'

describe('loadToolkit', () => {
  it('makes one toolkit, and takes it again when its module is loaded afresh', async () => {
    const toolkit = await loadToolkit()
    vi.resetModules()
    const fresh = await import('./toolkit')
    expect((await fresh.loadToolkit()) === toolkit).toBe(true)
    expect(VerovioToolkit.instances.length).toBe(1)
  })
})
