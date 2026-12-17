import { PIANO, type Midi } from '@/shared/lib/music'
import type { PedalKind } from '@/shared/lib/schedule'
import { createListeners } from './listeners'
import { parseMidiMessage } from './parse-message'
import { requestMidiAccess, type MidiAccess } from './request-access'
import {
  ANY_KEYBOARD,
  DEVICE_NAME_MAX,
  type MidiDevice,
  type MidiPort,
  type MidiStatus,
  type NoteEvent,
  type ControlEvent,
  type PedalEvent,
} from './types'

const refusal = (refused: Exclude<MidiAccess, { readonly ok: true }>): MidiStatus =>
  refused.problem === 'failed'
    ? { state: 'failed', error: refused.error }
    : { state: refused.problem }

export const hasWebMidi = (navigator: Navigator | undefined = globalThis.navigator): boolean =>
  typeof navigator.requestMIDIAccess === 'function'

const midiPermission = async (): Promise<PermissionState> =>
  (await navigator.permissions.query({ name: 'midi' })).state

interface Holding {
  readonly device: string
  readonly keys: Set<Midi>
  readonly pedals: Set<PedalKind>
  readonly timers: Map<Midi, ReturnType<typeof setTimeout>>
}

const STUCK_AFTER_MS = 60_000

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

export function createWebMidi(
  requestAccess: () => Promise<MidiAccess> = () => requestMidiAccess(),
  permission: () => Promise<PermissionState> = midiPermission,
): MidiPort {
  const notes = createListeners<NoteEvent>()
  const pedals = createListeners<PedalEvent>()
  const controls = createListeners<ControlEvent>()
  const statuses = createListeners<MidiStatus>()
  let current: MidiStatus | null = null
  const report = (status: MidiStatus) => {
    current = status
    statuses.emit(status)
  }
  let choice = ANY_KEYBOARD
  let devices: readonly MidiDevice[] = []

  const held = new Map<string, Holding>()

  const listenTo = (input: MIDIInput) => {
    const holding = held.get(input.id) ?? {
      device: nameOf(input),
      keys: new Set<Midi>(),
      pedals: new Set<PedalKind>(),
      timers: new Map<Midi, ReturnType<typeof setTimeout>>(),
    }
    held.set(input.id, holding)
    input.onmidimessage = (event) => {
      const message = event.data
        ? parseMidiMessage(event.data, event.timeStamp, holding.pedals)
        : null
      if (!message) return
      if (message.kind === 'pedal') {
        const { kind: _kind, ...pedal } = message
        if (choice.filterControllers) {
          controls.emit({
            controller: event.data?.[1] ?? 0,
            value: pedal.down ? 127 : 0,
            time: pedal.time,
          })
          return
        }
        if (pedal.down === holding.pedals.has(pedal.pedal)) return
        if (pedal.down) holding.pedals.add(pedal.pedal)
        else holding.pedals.delete(pedal.pedal)
        pedals.emit(pedal)
        controls.emit({
          controller: event.data?.[1] ?? 0,
          value: pedal.down ? 127 : 0,
          time: pedal.time,
        })
        return
      }
      if (message.kind === 'control') {
        const { kind: _kind, ...control } = message
        controls.emit(control)
        return
      }
      if (message.kind === 'all-off') {
        for (const timer of holding.timers.values()) clearTimeout(timer)
        holding.timers.clear()
        for (const key of holding.keys)
          notes.emit({
            midi: key,
            device: holding.device,
            on: false,
            velocity: 0,
            time: message.time,
          })
        holding.keys.clear()
        return
      }
      const { kind: _kind, ...note } = message
      if (note.midi < PIANO.from || note.midi > PIANO.to) return
      if (note.on && choice.suspend && document.hidden) return
      if (note.on && note.velocity < (choice.softest ?? 0)) return
      const key = note.midi
      clearTimeout(holding.timers.get(key))
      holding.timers.delete(key)
      if (note.on) {
        holding.keys.add(key)
        holding.timers.set(
          key,
          setTimeout(() => {
            holding.timers.delete(key)
            if (holding.keys.delete(key))
              notes.emit({
                midi: key,
                device: holding.device,
                on: false,
                velocity: 0,
                time: performance.now(),
              })
          }, STUCK_AFTER_MS),
        )
      } else if (!holding.keys.delete(key)) return
      notes.emit({ ...note, midi: key, device: holding.device })
    }
  }

  const letGo = (id: string) => {
    const holding = held.get(id)
    if (!holding) return
    held.delete(id)
    for (const timer of holding.timers.values()) clearTimeout(timer)
    const time = performance.now()
    for (const key of holding.keys)
      notes.emit({ midi: key, device: holding.device, on: false, velocity: 0, time })
    for (const pedal of holding.pedals) pedals.emit({ pedal, down: false, time })
  }

  const hook = (access: MIDIAccess): MidiStatus => {
    const inputs = [...access.inputs.values()].filter((input) => input.state === 'connected')
    const heard = inputs.filter(
      (input) => choice.device === null || nameOf(input) === choice.device,
    )
    const heardIds = new Set(heard.map((input) => input.id))
    for (const id of [...held.keys()]) if (!heardIds.has(id)) letGo(id)
    for (const input of inputs) if (!heardIds.has(input.id)) input.onmidimessage = null
    for (const input of heard) listenTo(input)
    devices = devicesOf(access)
    const names = [...new Set(inputs.map(nameOf))]
    if (choice.device !== null && heard.length === 0)
      return { state: 'away', device: choice.device, devices: names }
    return names.length > 0 ? { state: 'connected', devices: names } : { state: 'no-device' }
  }

  let off = false

  let granted: MIDIAccess | null = null

  const hookUp = (access: MIDIAccess): MidiStatus => {
    granted = access
    off = false
    try {
      access.onstatechange = () => {
        if (!off) report(hook(access))
      }
      return hook(access)
    } catch (error) {
      return { state: 'failed', error }
    }
  }

  const input: MidiPort = {
    async reconnect() {
      const state = await permission().catch(() => null)
      return state === 'granted' ? input.connect() : null
    },
    async connect() {
      const asked: MidiAccess = granted ? { ok: true, access: granted } : await requestAccess()
      const status = asked.ok ? hookUp(asked.access) : refusal(asked)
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
    configure(next) {
      if (next.device === choice.device) {
        choice = next
        return
      }
      for (const id of [...held.keys()]) letGo(id)
      choice = next
      if (granted && !off) report(hook(granted))
    },
    current: () => current,
    onNote: notes.add,
    onPedal: pedals.add,
    onControl: controls.add,
    pedalsDown: () => new Set([...held.values()].flatMap((holding) => [...holding.pedals])),
    onStatus: statuses.add,
  }
  return input
}
