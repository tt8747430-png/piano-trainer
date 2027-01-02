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

const pluggedIn = () => {
  const input: PretendInput = {
    id: 'in',
    name: 'Stage piano',
    state: 'connected',
    onmidimessage: null,
  }
  const access = { inputs: new Map([['in', input]]), outputs: new Map(), onstatechange: null }
  return { input, access }
}

async function piano() {
  const { input, access } = pluggedIn()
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

  it('lets a held pedal go when the keyboard resets its controllers', async () => {
    const { port, send } = await piano()
    const heard: string[] = []
    port.onPedal(({ pedal, down }) => heard.push(`${pedal} ${down ? 'down' : 'up'}`))
    send([0xb0, 64, 127], [0xb0, 121, 0])
    expect(heard).toEqual(['sustain down', 'sustain up'])
    expect(port.pedalsDown().size).toBe(0)
  })

  it.each([false, true])(
    'lets a pedal held when the keyboard goes act again once it is back (pedals ignored: %s)',
    async (filterControllers) => {
      const { port, send } = await piano()
      port.configure({ device: null, filterControllers })
      const values: number[] = []
      port.onControl(({ value }) => values.push(value))
      send([0xb0, 64, 127])
      port.disconnect()
      await port.connect()
      send([0xb0, 64, 127])
      expect(values).toEqual([127, 0, 127])
    },
  )

  it('hears a pedal resting near its middle as one press when pedals are ignored', async () => {
    const { port, send } = await piano()
    port.configure({ device: null, filterControllers: true })
    const values: number[] = []
    port.onControl(({ value }) => values.push(value))
    send([0xb0, 64, 65], [0xb0, 64, 62], [0xb0, 64, 65], [0xb0, 64, 0])
    expect(values).toEqual([127, 0])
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

  it('asks the browser once however often it is connected meanwhile, and hooks no access turned off', async () => {
    const asked: { readonly input: PretendInput; readonly grant: () => void }[] = []
    vi.stubGlobal('navigator', {
      requestMIDIAccess: () =>
        new Promise((resolve) => {
          const { input, access } = pluggedIn()
          asked.push({ input, grant: () => resolve(access) })
        }),
    })
    const port = createWebMidi()
    const early = [port.connect(), port.connect()]
    expect(asked).toHaveLength(1)
    port.disconnect()
    const late = port.connect()
    expect(asked).toHaveLength(2)
    asked.forEach(({ grant }) => grant())
    await Promise.all([...early, late])
    expect(asked.map(({ input }) => input.onmidimessage !== null)).toEqual([false, true])
    expect(port.current()).toMatchObject({ state: 'connected' })
  })

  it('has let its pedals go by the time it says so', async () => {
    const { port, send } = await piano()
    const down: number[] = []
    port.onPedal(() => down.push(port.pedalsDown().size))
    send([0xb0, 64, 127])
    port.configure({ device: null, filterControllers: true })
    expect(down).toEqual([1, 0])
  })
})
