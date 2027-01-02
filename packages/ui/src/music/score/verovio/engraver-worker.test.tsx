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
  const first = engraver.engrave('<mei/>', { scale: 1 }, () => true)
  workers[0]?.onerror?.call(new Worker('data:,'), new ErrorEvent('error'))
  await expect(first).rejects.toThrow('could not start')
  expect(workers[0]?.terminate).toHaveBeenCalled()
  void engraver.engrave('<mei/>', { scale: 1 }, () => true)
  expect(workers).toHaveLength(2)
})

it('is warm once its worker has answered, and draws after that', async () => {
  const posted: unknown[] = []
  const worker: Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onerror'> = {
    ...closedWorker(),
    postMessage: (request: unknown) => void posted.push(request),
  }
  const engraver = engraverWorker(() => worker)
  const warm = engraver.warm()
  void engraver.engrave('<mei/>', { scale: 1 }, () => true)
  expect(posted).toEqual([{ id: 0, warm: true }])
  worker.onmessage?.call(
    new Worker('data:,'),
    new MessageEvent('message', { data: { id: 0, pages: [] } }),
  )
  await expect(warm).resolves.toBeUndefined()
  expect(posted).toHaveLength(2)
})

it('engraves the newest line next, past the ones nobody waits for any more', async () => {
  const posted: string[] = []
  const worker: Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onerror'> = {
    ...closedWorker(),
    postMessage: ({ mei }: { mei: string }) => void posted.push(mei),
  }
  const engraver = engraverWorker(() => worker)
  const wanted = new Set(['first', 'newest'])
  const ask = (mei: string) => engraver.engrave(mei, { scale: 1 }, () => wanted.has(mei))
  const first = ask('first')
  const stale = ['second', 'third'].map(ask)
  const newest = ask('newest')
  const answer = (id: number) =>
    worker.onmessage?.call(
      new Worker('data:,'),
      new MessageEvent('message', { data: { id, pages: [String(id)] } }),
    )
  expect(posted).toEqual(['first'])
  answer(0)
  expect(posted).toEqual(['first', 'newest'])
  answer(3)
  for (const each of stale) await expect(each).rejects.toThrow('Nobody waits')
  await expect(first).resolves.toEqual(['0'])
  await expect(newest).resolves.toEqual(['3'])
})
