import { expect, it, vi } from 'vitest'
import { engraverWorker } from './engraver-worker'

function closedWorker() {
  return {
    postMessage: vi.fn(),
    terminate: vi.fn(),
    onmessage: null,
    onerror: null,
  } satisfies Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onerror'>
}

it('fails what waits when the worker breaks, and opens a new one for the next score', async () => {
  const workers: Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onerror'>[] = []
  const engraver = engraverWorker(() => {
    const worker = closedWorker()
    workers.push(worker)
    return worker
  })
  const first = engraver.engrave('<mei/>', { scale: 1 })
  workers[0]?.onerror?.call(new Worker('data:,'), new ErrorEvent('error'))
  await expect(first).rejects.toThrow('could not start')
  expect(workers[0]?.terminate).toHaveBeenCalled()
  void engraver.engrave('<mei/>', { scale: 1 })
  expect(workers).toHaveLength(2)
})
