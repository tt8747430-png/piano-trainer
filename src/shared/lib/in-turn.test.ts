import { expect, it } from 'vitest'
import { createInTurn } from './in-turn'

it('sends each change only after the one before it has ended, also when that one failed', async () => {
  const inTurn = createInTurn()
  const said: string[] = []
  const change =
    (name: string, fails = false) =>
    async () => {
      said.push(`${name} sent`)
      await Promise.resolve()
      said.push(`${name} ended`)
      if (fails) throw new Error(name)
    }
  const first = inTurn(change('first', true))
  const second = inTurn(change('second'))
  await expect(first).rejects.toThrow('first')
  await second
  expect(said).toEqual(['first sent', 'first ended', 'second sent', 'second ended'])
})
