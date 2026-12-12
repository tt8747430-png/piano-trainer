import type { Midi } from '@/shared/lib/music'
import type { PedalKind } from '@/shared/lib/schedule'
import { createListeners } from './listeners'
import type {
  ControlEvent,
  MidiChoice,
  MidiDevice,
  MidiPort,
  MidiStatus,
  NoteEvent,
  PedalEvent,
} from './types'

interface At {
  readonly time?: number
}

export interface FakeMidi extends MidiPort {
  press(midi: Midi, at?: At & { readonly velocity?: number }): void
  release(midi: Midi, at?: At): void
  pedal(down: boolean, at?: At & { readonly pedal?: PedalKind }): void
  control(controller: number, value?: number): void
  setStatus(status: MidiStatus): void
  readonly choices: readonly MidiChoice[]
}

const devicesIn = (status: MidiStatus | null, output: boolean): readonly MidiDevice[] =>
  status && 'devices' in status
    ? status.devices.map((name) => ({ name, manufacturer: '', input: true, output }))
    : []

export function createFakeMidi(
  status: MidiStatus = { state: 'connected', devices: ['Keyboard'] },
  { allowed = false, output = false }: { allowed?: boolean; output?: boolean } = {},
): FakeMidi {
  let current: MidiStatus | null = null
  let devices: readonly MidiDevice[] = []
  const notes = createListeners<NoteEvent>()
  const pedals = createListeners<PedalEvent>()
  const controls = createListeners<ControlEvent>()
  const down = new Set<PedalKind>()
  const statuses = createListeners<MidiStatus>()
  const choices: MidiChoice[] = []
  const report = (next: MidiStatus) => {
    current = next
    devices = devicesIn(next, output)
    statuses.emit(next)
  }
  const connect = async () => {
    const next = current === null || current.state === 'off' ? status : current
    report(next)
    return next
  }
  return {
    connect,
    reconnect: async () => (allowed ? connect() : null),
    current: () => current,
    onNote: notes.add,
    onPedal: pedals.add,
    onControl: controls.add,
    control: (controller, value = 127) => {
      controls.emit({ controller, value, time: performance.now() })
    },
    onStatus: statuses.add,
    disconnect: () => report({ state: 'off' }),
    devices: () => devices,
    press: (midi, { time = performance.now(), velocity = 100 } = {}) => {
      notes.emit({ midi, on: true, velocity, time })
    },
    release: (midi, { time = performance.now() } = {}) => {
      notes.emit({ midi, on: false, velocity: 0, time })
    },
    pedal: (isDown, { time = performance.now(), pedal = 'sustain' } = {}) => {
      if (isDown) down.add(pedal)
      else down.delete(pedal)
      pedals.emit({ pedal, down: isDown, time })
    },
    pedalsDown: () => new Set(down),
    setStatus: report,
    configure(choice) {
      choices.push(choice)
    },
    get choices() {
      return choices
    },
  }
}
