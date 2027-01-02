import { PIANO, type Midi } from '@piano/music'
import type { PedalKind } from '@/shared/lib/schedule'
import { createListeners } from './listeners'
import { createNoteListeners } from './note-listeners'
import { parseMidiMessage } from './parse-message'
import { refusedStatus, requestMidiAccess, type MidiAccess } from './request-access'
import {
  ANY_KEYBOARD,
  DEVICE_NAME_MAX,
  type MidiDevice,
  type MidiPort,
  type MidiStatus,
  type ControlEvent,
  type PedalEvent,
} from './types'

export const hasWebMidi = (navigator: Navigator | undefined = globalThis.navigator): boolean =>
  typeof navigator.requestMIDIAccess === 'function'

const midiPermission = async (): Promise<PermissionState> =>
  (await navigator.permissions.query({ name: 'midi' })).state

interface Holding {
  readonly device: string
  readonly keys: Map<Midi, Set<number>>
  readonly pedals: Map<PedalKind, number>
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
  const notes = createNoteListeners()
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

  const lift = (holding: Holding, key: Midi, time: number) => {
    clearTimeout(holding.timers.get(key))
    holding.timers.delete(key)
    if (holding.keys.delete(key))
      notes.emit({ midi: key, device: holding.device, on: false, velocity: 0, time })
  }
  const liftAll = (holding: Holding, time: number) => {
    for (const key of [...holding.keys.keys()]) lift(holding, key, time)
  }
  const releasePedals = (holding: Holding, time: number) => {
    const released = [...holding.pedals]
    holding.pedals.clear()
    for (const [pedal, controller] of released) {
      if (!choice.filterControllers)
        pedals.emit({ pedal, device: holding.device, down: false, time })
      controls.emit({ controller, value: 0, time })
    }
  }

  const listenTo = (input: MIDIInput) => {
    const holding = held.get(input.id) ?? {
      device: nameOf(input),
      keys: new Map<Midi, Set<number>>(),
      pedals: new Map<PedalKind, number>(),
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
        const controller = event.data?.[1] ?? 0
        if (pedal.down === holding.pedals.has(pedal.pedal)) return
        if (pedal.down) holding.pedals.set(pedal.pedal, controller)
        else holding.pedals.delete(pedal.pedal)
        if (!choice.filterControllers) pedals.emit({ ...pedal, device: holding.device })
        controls.emit({ controller, value: pedal.down ? 127 : 0, time: pedal.time })
        return
      }
      if (message.kind === 'control') {
        const { kind: _kind, ...control } = message
        controls.emit(control)
        return
      }
      if (message.kind === 'all-off') {
        liftAll(holding, message.time)
        return
      }
      if (message.kind === 'pedals-up') {
        releasePedals(holding, message.time)
        return
      }
      const { kind: _kind, ...note } = message
      if (note.midi < PIANO.from || note.midi > PIANO.to) return
      if (note.on && choice.suspend && document.hidden) return
      if (note.on && note.velocity < (choice.softest ?? 0)) return
      const key = note.midi
      const channel = (event.data?.[0] ?? 0) & 0x0f
      if (!note.on) {
        const channels = holding.keys.get(key)
        channels?.delete(channel)
        if (channels?.size === 0) lift(holding, key, note.time)
        return
      }
      if (holding.keys.get(key)?.has(channel)) lift(holding, key, note.time)
      const layered = holding.keys.get(key)
      if (layered) {
        layered.add(channel)
        return
      }
      holding.keys.set(key, new Set([channel]))
      holding.timers.set(
        key,
        setTimeout(() => lift(holding, key, performance.now()), STUCK_AFTER_MS),
      )
      notes.emit({ ...note, device: holding.device })
    }
  }

  const letGo = (id: string) => {
    const holding = held.get(id)
    if (!holding) return
    held.delete(id)
    const time = performance.now()
    liftAll(holding, time)
    releasePedals(holding, time)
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
  let disconnects = 0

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

  const ask = async (): Promise<MidiStatus> => {
    const before = disconnects
    const asked: MidiAccess = granted ? { ok: true, access: granted } : await requestAccess()
    if (before !== disconnects) return current ?? { state: 'off' }
    const status = asked.ok ? hookUp(asked.access) : refusedStatus(asked)
    report(status)
    return status
  }
  let asking: Promise<MidiStatus> | null = null

  const input: MidiPort = {
    async reconnect() {
      const state = await permission().catch(() => null)
      return state === 'granted' ? input.connect() : null
    },
    connect() {
      if (asking) return asking
      const request = ask().finally(() => {
        if (asking === request) asking = null
      })
      asking = request
      return request
    },
    disconnect() {
      disconnects += 1
      asking = null
      off = true
      for (const id of [...held.keys()]) letGo(id)
      if (granted) for (const each of granted.inputs.values()) each.onmidimessage = null
      devices = []
      report({ state: 'off' })
    },
    devices: () => devices,
    configure(next) {
      if (next.device === choice.device) {
        if (next.filterControllers !== choice.filterControllers)
          for (const holding of held.values()) releasePedals(holding, performance.now())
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
    pedalsDown: () =>
      new Set(
        choice.filterControllers
          ? []
          : [...held.values()].flatMap((holding) => [...holding.pedals.keys()]),
      ),
    onStatus: statuses.add,
  }
  return input
}
