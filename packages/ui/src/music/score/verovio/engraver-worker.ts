import type { EngraverReply, EngraverRequest } from './engraver-messages'
import type { EngraveOptions } from './toolkit'

type OpenWorker = () => Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onerror'>

interface Waiting {
  readonly resolve: (pages: string[]) => void
  readonly reject: (error: Error) => void
}

export function engraverWorker(open: OpenWorker) {
  let worker: ReturnType<OpenWorker> | undefined
  let nextId = 0
  const waiting = new Map<number, Waiting>()
  const fail = (reason: string) => {
    worker?.terminate()
    worker = undefined
    const left = [...waiting.values()]
    waiting.clear()
    for (const { reject } of left) reject(new Error(reason))
  }
  const opened = () => {
    if (worker) return worker
    worker = open()
    worker.onmessage = (event: MessageEvent<EngraverReply>) => {
      const reply = event.data
      const asked = waiting.get(reply.id)
      waiting.delete(reply.id)
      if ('error' in reply) asked?.reject(new Error(reply.error))
      else asked?.resolve(reply.pages)
    }
    worker.onerror = (event) =>
      fail((event instanceof ErrorEvent && event.message) || 'The engraver could not start')
    return worker
  }
  const post = (request: EngraverRequest) => opened().postMessage(request)
  return {
    warm: () => post({ warm: true }),
    engrave: (mei: string, options: EngraveOptions) =>
      new Promise<string[]>((resolve, reject) => {
        const id = nextId++
        waiting.set(id, { resolve, reject })
        post({ id, mei, options })
      }),
  }
}
