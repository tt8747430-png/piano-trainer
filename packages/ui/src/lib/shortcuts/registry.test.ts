import { expect, it, vi } from 'vitest'
import { createShortcutRegistry } from './registry'

it('tells its readers of a new label and leaves the groups in their order', () => {
  const registry = createShortcutRegistry()
  const outer = { name: 'Page', scope: 'screen', shortcuts: () => [] } as const
  const inner = { name: 'Mode', scope: 'screen', shortcuts: () => [] } as const
  registry.add(outer)
  registry.add(inner)
  const before = registry.groups()
  const reader = vi.fn()
  registry.subscribe(reader)
  registry.relabelled()
  expect(reader).toHaveBeenCalledOnce()
  expect(registry.groups()).toEqual([outer, inner])
  expect(registry.groups()).not.toBe(before)
})
