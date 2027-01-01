import { expect, it } from 'vitest'
import { inTurn } from './in-turn'

it('starts the next only when the one before is made, and keeps the order', async () => {
  const heard: string[] = []
  const made = await inTurn(['a', 'b', 'c'], async (name, at) => {
    heard.push(`start ${name}`)
    await Promise.resolve()
    heard.push(`end ${name}`)
    return `${name}${at}`
  })
  expect(heard).toEqual(['start a', 'end a', 'start b', 'end b', 'start c', 'end c'])
  expect(made).toEqual(['a0', 'b1', 'c2'])
})
