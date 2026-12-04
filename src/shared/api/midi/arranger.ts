import { createListeners } from './listeners'

export type ArrangerEvent =
  | {
      readonly kind: 'start' | 'continue' | 'stop' | 'clock'
      readonly time: number
    }
  | { readonly kind: 'section'; readonly section: number; readonly time: number }

export type ArrangerStatus =
  | { readonly state: 'connected'; readonly device: string }
  | { readonly state: 'no-device' }
  | { readonly state: 'denied' }
  | { readonly state: 'unsupported' }

export interface ArrangerPort {
  connect(): Promise<ArrangerStatus>
  disconnect(): void
  current(): ArrangerStatus | null
  onStatus(listener: (status: ArrangerStatus) => void): () => void
  onTransport(listener: (event: ArrangerEvent) => void): () => void
  send(bytes: readonly number[], at?: number): void
}

const REALTIME: Readonly<Record<number, 'start' | 'continue' | 'stop' | 'clock'>> = {
  0xf8: 'clock',
  0xfa: 'start',
  0xfb: 'continue',
  0xfc: 'stop',
}
const ARRANGER = /genos|tyros|psr|yamaha|digital workstation/i

function arrangerOf(access: MIDIAccess): { input: MIDIInput; output: MIDIOutput | null } | null {
  const inputs = [...access.inputs.values()].filter((port) => port.state === 'connected')
  const outputs = [...access.outputs.values()].filter((port) => port.state === 'connected')
  const named = (port: MIDIPort) => port.name ?? port.id
  const input = inputs.find((port) => ARRANGER.test(named(port))) ?? inputs[0]
  if (!input) return null
  const output =
    outputs.find((port) => named(port) === named(input)) ??
    outputs.find((port) => ARRANGER.test(named(port))) ??
    null
  return { input, output }
}

export function createWebArranger(
  requestAccess: () => Promise<MIDIAccess> = () => navigator.requestMIDIAccess({ sysex: true }),
): ArrangerPort {
  const statuses = createListeners<ArrangerStatus>()
  const transport = createListeners<ArrangerEvent>()
  let current: ArrangerStatus | null = null
  let access: MIDIAccess | null = null
  let linked: { input: MIDIInput; output: MIDIOutput | null } | null = null
  const report = (status: ArrangerStatus) => {
    current = status
    statuses.emit(status)
  }
  const hear = (event: MIDIMessageEvent) => {
    const data = event.data
    if (!data) return
    const kind = data.length === 1 ? REALTIME[data[0] ?? 0] : undefined
    if (kind) transport.emit({ kind, time: event.timeStamp })
    const [f0, maker, device, model, ss, on, end] = data
    if (
      data.length === 7 &&
      f0 === 0xf0 &&
      maker === 0x43 &&
      device === 0x7e &&
      model === 0x00 &&
      on === 0x7f &&
      end === 0xf7 &&
      ss !== undefined
    )
      transport.emit({ kind: 'section', section: ss, time: event.timeStamp })
  }
  const link = () => {
    linked?.input.removeEventListener('midimessage', hear)
    linked = access ? arrangerOf(access) : null
    linked?.input.addEventListener('midimessage', hear)
    return linked
      ? ({ state: 'connected', device: linked.input.name ?? linked.input.id } as const)
      : ({ state: 'no-device' } as const)
  }
  return {
    async connect() {
      if (typeof navigator?.requestMIDIAccess !== 'function') {
        report({ state: 'unsupported' })
        return { state: 'unsupported' }
      }
      try {
        access ??= await requestAccess()
        access.onstatechange = () => report(link())
        const status = link()
        report(status)
        return status
      } catch {
        report({ state: 'denied' })
        return { state: 'denied' }
      }
    },
    disconnect() {
      linked?.input.removeEventListener('midimessage', hear)
      linked = null
      if (access) access.onstatechange = null
      current = null
    },
    current: () => current,
    onStatus: statuses.add,
    onTransport: transport.add,
    send(bytes, at) {
      linked?.output?.send([...bytes], at)
    },
  }
}

export interface FakeArranger extends ArrangerPort {
  play(kind: 'start' | 'continue' | 'stop' | 'clock', time?: number): void
  section(ss: number, time?: number): void
  readonly sent: readonly (readonly number[])[]
  readonly times: readonly (number | undefined)[]
}

export function createFakeArranger(
  status: ArrangerStatus = { state: 'connected', device: 'Digital Workstation' },
): FakeArranger {
  const statuses = createListeners<ArrangerStatus>()
  const transport = createListeners<ArrangerEvent>()
  let current: ArrangerStatus | null = null
  const sent: (readonly number[])[] = []
  const times: (number | undefined)[] = []
  return {
    async connect() {
      current = status
      statuses.emit(status)
      return status
    },
    disconnect() {
      current = null
    },
    current: () => current,
    onStatus: statuses.add,
    onTransport: transport.add,
    send(bytes, at) {
      if (current?.state !== 'connected') return
      sent.push([...bytes])
      times.push(at)
    },
    play(kind, time = performance.now()) {
      transport.emit({ kind, time })
    },
    section(section, time = performance.now()) {
      transport.emit({ kind: 'section', section, time })
    },
    sent,
    times,
  }
}
