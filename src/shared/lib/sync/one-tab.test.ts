import { expect, it } from 'vitest'
import { inOneTab } from './one-tab'

it('goes on without its turn when another tab holds it for too long', async () => {
  let wake = (_said: string) => {}
  const held = inOneTab(() => new Promise<string>((resolve) => (wake = resolve)))
  await expect(inOneTab(() => Promise.resolve('synced'), 20)).resolves.toBe('synced')
  wake('woken')
  await expect(held).resolves.toBe('woken')
})
