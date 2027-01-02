import type { EngraverReply, EngraverRequest } from './engraver-messages'
import type { EngraveOptions } from './engrave-options'

type OpenWorker = () => Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onerror'>

interface Waiting {
  readonly request: EngraverRequest
  readonly wanted: () => boolean
  readonly resolve: (pages: string[]) => void
  readonly reject: (error: Error) => void
}

export function engraverWorker(open: OpenWorker) {
  let worker: ReturnType<OpenWorker> | undefined
  let nextId = 0
  let engraving: Waiting | undefined
  let queue: readonly Waiting[] = []
  const fail = (reason: string) => {
    worker?.terminate()
    worker = undefined
    const left = [...(engraving ? [engraving] : []), ...queue]
    engraving = undefined
    queue = []
    for (const { reject } of left) reject(new Error(reason))
  }
  const opened = () => {
    if (worker) return worker
    worker = open()
    worker.onmessage = (event: MessageEvent<EngraverReply>) => {
      const reply = event.data
      const asked = engraving
      if (asked?.request.id !== reply.id) return
      engraving = undefined
      if ('error' in reply) asked.reject(new Error(reply.error))
      else asked.resolve(reply.pages)
      next()
    }
    worker.onerror = (event) =>
      fail((event instanceof ErrorEvent && event.message) || 'The engraver could not start')
    return worker
  }
  const post = (request: EngraverRequest) => opened().postMessage(request)
  const next = () => {
    while (!engraving) {
      const [first, ...others] = queue
      if (!first) return
      queue = others
      if (first.wanted()) {
        engraving = first
        post(first.request)
      } else first.reject(new Error('Nobody waits for this drawing'))
    }
  }
  const ask = (request: EngraverRequest, wanted: () => boolean) =>
    new Promise<string[]>((resolve, reject) => {
      queue = [...queue, { request, wanted, resolve, reject }]
      next()
    })
  return {
    warm: async () => void (await ask({ id: nextId++, warm: true }, () => true)),
    engrave: (mei: string, options: EngraveOptions, wanted: () => boolean) =>
      ask({ id: nextId++, mei, options }, wanted),
  }
}
