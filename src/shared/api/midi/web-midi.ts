import type { NoteOutput } from '@/shared/api/audio'
import { midi, PIANO, type Midi } from '@/shared/lib/music'
import type { PedalKind } from '@/shared/lib/schedule'
import { createListeners } from './listeners'
import { createMidiLog } from './log'
import { parseMidiMessage } from './parse-message'
import {
  ANY_KEYBOARD,
  DEVICE_NAME_MAX,
  type MidiDevice,
  type MidiPort,
  type MidiStatus,
  type NoteEvent,
  type PedalEvent,
} from './types'

export const hasWebMidi = (navigator: Navigator | undefined = globalThis.navigator): boolean =>
  typeof navigator?.requestMIDIAccess === 'function'

const midiPermission = async (): Promise<PermissionState> =>
  (await navigator.permissions.query({ name: 'midi' })).state

interface Holding {
  readonly keys: Set<Midi>
  readonly pedals: Set<PedalKind>
}

const nameOf = (port: MIDIPort) => (port.name || port.id).slice(0, DEVICE_NAME_MAX)

const isConnected = (port: MIDIPort) => port.state === 'connected'

function devicesOf(access: MIDIAccess): MidiDevice[] {
  const devices = new Map<string, MidiDevice>()
  const add = (port: MIDIPort, input: boolean) => {
    const name = nameOf(port)
    const known = devices.get(name)
    devices.set(name, {
      name,
      manufacturer: known?.manufacturer || port.manufacturer || '',
      input: input || (known?.input ?? false),
      output: !input || (known?.output ?? false),
    })
  }
  for (const port of access.inputs.values()) if (isConnected(port)) add(port, true)
  for (const port of access.outputs.values()) if (isConnected(port)) add(port, false)
  return [...devices.values()]
}

const NOTE_ON = 0x90
const NOTE_OFF = 0x80
const CONTROL_CHANGE = 0xb0
const SUSTAIN_CONTROLLER = 64
const RELEASE_VELOCITY = 64

function speakerOf(output: MIDIOutput): NoteOutput {
  return {
    noteOn: (key, velocity, pageTime) => output.send([NOTE_ON, key, velocity], pageTime),
    noteOff: (key, pageTime) => output.send([NOTE_OFF, key, RELEASE_VELOCITY], pageTime),
    sustain: (down, pageTime) =>
      output.send([CONTROL_CHANGE, SUSTAIN_CONTROLLER, down ? 127 : 0], pageTime),
    clear: () => {
      if ('clear' in output && typeof output.clear === 'function') output.clear()
    },
  }
}

export function createWebMidi(
  requestAccess: () => Promise<MIDIAccess> = () => navigator.requestMIDIAccess(),
  permission: () => Promise<PermissionState> = midiPermission,
): MidiPort {
  const notes = createListeners<NoteEvent>()
  const pedals = createListeners<PedalEvent>()
  const statuses = createListeners<MidiStatus>()
  let current: MidiStatus | null = null
  const report = (status: MidiStatus) => {
    current = status
    statuses.emit(status)
  }
  let choice = ANY_KEYBOARD
  const log = createMidiLog()
  let devices: readonly MidiDevice[] = []

  const held = new Map<string, Holding>()

  const logOnly = (input: MIDIInput) => {
    input.onmidimessage = (event) => {
      if (event.data) log.add(nameOf(input), event.data, event.timeStamp)
    }
  }

  const listenTo = (input: MIDIInput) => {
    const holding = held.get(input.id) ?? { keys: new Set<Midi>(), pedals: new Set<PedalKind>() }
    held.set(input.id, holding)
    input.onmidimessage = (event) => {
      if (event.data) log.add(nameOf(input), event.data, event.timeStamp)
      const message = event.data
        ? parseMidiMessage(event.data, event.timeStamp, choice.reversedPedal, holding.pedals)
        : null
      if (!message) return
      if (message.kind === 'pedal') {
        const { kind: _kind, ...pedal } = message
        if (pedal.down === holding.pedals.has(pedal.pedal)) return
        if (pedal.down) holding.pedals.add(pedal.pedal)
        else holding.pedals.delete(pedal.pedal)
        pedals.emit(pedal)
        return
      }
      if (message.kind === 'all-off') {
        for (const key of holding.keys)
          notes.emit({ midi: key, on: false, velocity: 0, time: message.time })
        holding.keys.clear()
        return
      }
      const { kind: _kind, ...note } = message
      const shifted = note.midi + 12 * choice.octaveShift
      if (shifted < PIANO.from || shifted > PIANO.to) return
      const key = midi(shifted)
      if (note.on) holding.keys.add(key)
      else if (!holding.keys.delete(key)) return
      notes.emit({ ...note, midi: key })
    }
  }

  const letGo = (id: string) => {
    const holding = held.get(id)
    if (!holding) return
    held.delete(id)
    const time = performance.now()
    for (const key of holding.keys) notes.emit({ midi: key, on: false, velocity: 0, time })
    for (const pedal of holding.pedals) pedals.emit({ pedal, down: false, time })
  }

  const hook = (access: MIDIAccess): MidiStatus => {
    const inputs = [...access.inputs.values()].filter((input) => input.state === 'connected')
    const heard = inputs.filter(
      (input) => choice.device === null || nameOf(input) === choice.device,
    )
    const heardIds = new Set(heard.map((input) => input.id))
    for (const id of [...held.keys()]) if (!heardIds.has(id)) letGo(id)
    for (const input of inputs) if (!heardIds.has(input.id)) logOnly(input)
    for (const input of heard) listenTo(input)
    devices = devicesOf(access)
    const names = [...new Set(inputs.map(nameOf))]
    if (choice.device !== null && heard.length === 0)
      return { state: 'away', device: choice.device, devices: names }
    return names.length > 0 ? { state: 'connected', devices: names } : { state: 'no-device' }
  }

  let off = false

  let granted: MIDIAccess | null = null
  const connectedOutputs = (): MIDIOutput[] =>
    granted && !off
      ? [...granted.outputs.values()].filter((output) => output.state === 'connected')
      : []

  const input: MidiPort = {
    async reconnect() {
      const state = await permission().catch(() => null)
      return state === 'granted' ? input.connect() : null
    },
    async connect() {
      let status: MidiStatus
      try {
        const access = (granted ??= await requestAccess())
        off = false
        access.onstatechange = () => {
          if (!off) report(hook(access))
        }
        status = hook(access)
      } catch {
        status = { state: 'denied' }
      }
      report(status)
      return status
    },
    disconnect() {
      off = true
      for (const id of [...held.keys()]) letGo(id)
      if (granted) for (const each of granted.inputs.values()) each.onmidimessage = null
      devices = []
      report({ state: 'off' })
    },
    devices: () => devices,
    log: log.entries,
    onLog: log.subscribe,
    clearLog: log.clear,
    configure(next) {
      if (
        next.device === choice.device &&
        next.octaveShift === choice.octaveShift &&
        next.reversedPedal === choice.reversedPedal
      )
        return
      for (const id of [...held.keys()]) letGo(id)
      choice = next
      if (granted && !off) report(hook(granted))
    },
    current: () => current,
    outputs: () => [...new Set(connectedOutputs().map(nameOf))],
    noteOutput() {
      const outputs = connectedOutputs()
      const chosenHere =
        granted !== null &&
        [...granted.inputs.values()].some(
          (each) => each.state === 'connected' && nameOf(each) === choice.device,
        )
      const output =
        outputs.find((each) => choice.device === null || nameOf(each) === choice.device) ??
        (chosenHere && outputs.length === 1 ? outputs[0] : undefined)
      return output ? speakerOf(output) : null
    },
    onNote: notes.add,
    onPedal: pedals.add,
    pedalsDown: () => new Set([...held.values()].flatMap((holding) => [...holding.pedals])),
    onStatus: statuses.add,
  }
  return input
}
