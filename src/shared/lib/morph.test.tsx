import { expect, it, vi } from 'vitest'
import { morph } from './morph'

const root = document.documentElement

it('keeps the marks of the second change while it runs, and takes them off at its end', async () => {
  const moving = window.matchMedia('(max-width: 0px)')
  vi.spyOn(window, 'matchMedia').mockReturnValue(moving)
  morph(() => undefined, 'keys-fold')
  morph(() => undefined, 'keys-unfold')
  await new Promise((done) => setTimeout(done, 60))
  expect(root.getAttribute('data-morph')).toBe('keys-unfold')
  expect(root.hasAttribute('data-morphing')).toBe(true)
  await expect.poll(() => root.hasAttribute('data-morphing')).toBe(false)
  expect(root.hasAttribute('data-morph')).toBe(false)
})
