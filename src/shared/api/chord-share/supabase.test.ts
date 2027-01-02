import { createClient } from '@supabase/supabase-js'
import { afterEach, expect, it, vi } from 'vitest'
import type { Database } from '../supabase/database.types'
import { createSupabaseChordShare } from './supabase'

afterEach(() => vi.unstubAllGlobals())

const settled = () => new Promise((resolve) => setTimeout(resolve))

it('joins the live sheet once the connection is back, unless the sheet was left', async () => {
  vi.stubGlobal('window', new EventTarget())
  const backend = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')))
  const line = createSupabaseChordShare(backend).open('sheet', {
    onJoined: () => undefined,
    onChanged: () => undefined,
    onPlaying: () => undefined,
  })
  await settled()
  expect(backend).toHaveBeenCalledTimes(1)
  window.dispatchEvent(new Event('online'))
  await settled()
  expect(backend).toHaveBeenCalledTimes(2)
  line.close()
  window.dispatchEvent(new Event('online'))
  await settled()
  expect(backend).toHaveBeenCalledTimes(2)
})

it('tells of every joining of the live sheet, the one after a lost connection too', async () => {
  const sockets: AnsweringSocket[] = []
  class AnsweringSocket extends EventTarget {
    static readonly CONNECTING = 0
    static readonly OPEN = 1
    static readonly CLOSING = 2
    static readonly CLOSED = 3
    readyState = AnsweringSocket.CONNECTING
    binaryType = 'arraybuffer'
    onopen: (() => void) | null = null
    onclose: ((event: { code: number }) => void) | null = null
    onerror: (() => void) | null = null
    onmessage: ((event: { data: string }) => void) | null = null
    constructor() {
      super()
      sockets.push(this)
      setTimeout(() => {
        this.readyState = AnsweringSocket.OPEN
        this.onopen?.()
      })
    }
    send(message: string) {
      const [joined, ref, topic] = JSON.parse(message)
      const reply = [joined, ref, topic, 'phx_reply', { status: 'ok', response: {} }]
      setTimeout(() => this.onmessage?.({ data: JSON.stringify(reply) }))
    }
    close() {
      this.readyState = AnsweringSocket.CLOSED
      this.onclose?.({ code: 1006 })
    }
  }
  vi.stubGlobal('WebSocket', AnsweringSocket)
  const client = createClient<Database>('http://localhost', 'key')
  const onJoined = vi.fn()
  const line = createSupabaseChordShare(() => Promise.resolve(client)).open('sheet', {
    onJoined,
    onChanged: () => undefined,
    onPlaying: () => undefined,
  })
  await vi.waitFor(() => expect(onJoined).toHaveBeenCalledTimes(1))
  sockets.at(-1)?.close()
  await vi.waitFor(() => expect(onJoined).toHaveBeenCalledTimes(2), 5000)
  line.close()
})
