import { describe, expect, it, vi } from 'vitest'
import { createWebMidi } from './web-midi'

interface Heard {
  readonly data: Uint8Array
  readonly timeStamp: number
}
interface PretendInput {
  readonly id: string
  readonly name: string
  readonly state: string
  onmidimessage: ((event: Heard) => void) | null
}

async function piano() {
  const input: PretendInput = {
    id: 'in',
    name: 'Stage piano',
    state: 'connected',
    onmidimessage: null,
  }
  const access = { inputs: new Map([['in', input]]), outputs: new Map(), onstatechange: null }
  vi.stubGlobal('navigator', { requestMIDIAccess: () => Promise.resolve(access) })
  const port = createWebMidi()
  await port.connect()
  return {
    port,
    send: (...messages: readonly (readonly number[])[]) =>
      messages.forEach((bytes) =>
        input.onmidimessage?.({ data: Uint8Array.from(bytes), timeStamp: 0 }),
      ),
  }
}

describe('a keyboard heard over Web MIDI', () => {
  it.each<[string, readonly (readonly number[])[], string]>([
    [
      'one channel',
      [
        [0x90, 60, 80],
        [0x80, 60, 0],
      ],
      '+60 -60',
    ],
    [
      'two layered channels',
      [
        [0x90, 60, 80],
        [0x91, 60, 80],
        [0x80, 60, 0],
        [0x81, 60, 0],
      ],
      '+60 -60',
    ],
    [
      'a key pressed again after its release was lost',
      [
        [0x90, 60, 80],
        [0x90, 60, 80],
        [0x80, 60, 0],
      ],
      '+60 -60 +60 -60',
    ],
    ['a release with no press', [[0x80, 60, 0]], ''],
  ])('hears each press once and lets it go once: %s', async (_, messages, expected) => {
    const { port, send } = await piano()
    const heard: string[] = []
    port.onNote(({ on, midi }) => heard.push(`${on ? '+' : '-'}${midi}`))
    send(...messages)
    expect(heard.join(' ')).toBe(expected)
  })

  it('lets a held pedal go when pedals and knobs start to be ignored', async () => {
    const { port, send } = await piano()
    const heard: string[] = []
    port.onPedal(({ pedal, down }) => heard.push(`${pedal} ${down ? 'down' : 'up'}`))
    send([0xb0, 64, 127])
    port.configure({ device: null, filterControllers: true })
    send([0xb0, 64, 0])
    expect(heard).toEqual(['sustain down', 'sustain up'])
    expect(port.pedalsDown().size).toBe(0)
  })

  it('stays off when it is turned off before the browser has answered', async () => {
    const { port } = await piano()
    const late = createWebMidi()
    const answer = late.connect()
    late.disconnect()
    expect(await answer).toEqual({ state: 'off' })
    expect(late.current()).toEqual({ state: 'off' })
    expect(port.current()).toMatchObject({ state: 'connected' })
  })
})
