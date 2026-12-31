import { hasFinePointer } from '@/shared/lib/pointers'
import type { KeyboardSound, Midi } from '@piano/music'
import { pageTicker, steadyTicker, type Ticker } from '@/shared/lib/ticker'
import {
  SOFT_GAIN,
  type ClickSound,
  type ClickVoice,
  type DrumSound,
  type KitPiece,
  type NoteSound,
  type Sound,
} from '@/shared/lib/schedule'
import { createInstruments, type Instruments } from './instruments'
import { createLiveVoice } from './live-voice'
import { createLookahead } from './lookahead'
import { recordingBytes } from './recording-files'
import { createRecordingPlayer, type RecordingVoice } from './recording-player'
import { createSampleLoader, type SampleLoader } from './sample-loader'
import type { SamplerVoice } from './sampler'
import { createSoundingKeys, NOTHING_PLAYED } from './sounding'
import { PLAY_DELAY, type AudioOutput, type Room } from './types'
import {
  createRecordedSounds,
  fetchSound,
  isRecordedSound,
  type LoadSound,
  type RecordedSound,
} from './recorded-sounds'

const stringDecay = (key: Midi): number => 1.5 + (4.5 * (108 - key)) / 87

const PARTIALS = [
  { multiple: 1, type: 'triangle', level: 1 },
  { multiple: 2, type: 'sine', level: 0.35 },
  { multiple: 3, type: 'sine', level: 0.12 },
] as const
const SILENT = 0.0001

const frequencyOf = (key: Midi) => 440 * 2 ** ((key - 69) / 12)

const LIMITER = { threshold: -3, knee: 0, ratio: 20, attack: 0.002, release: 0.2 } as const

const ROOM_SOUND: Readonly<
  Record<Exclude<Room, 'off'>, { readonly tail: number; readonly wet: number }>
> = {
  studio: { tail: 0.8, wet: 0.14 },
  hall: { tail: 2.2, wet: 0.24 },
  cathedral: { tail: 4.5, wet: 0.34 },
}

function roomImpulse(context: BaseAudioContext, tail: number): AudioBuffer {
  const length = Math.max(1, Math.round(tail * context.sampleRate))
  const impulse = context.createBuffer(2, length, context.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    for (let at = 0; at < length; at++) data[at] = (Math.random() * 2 - 1) * (1 - at / length) ** 3
  }
  return impulse
}

interface Bus {
  readonly input: GainNode
  readonly reverb: ConvolverNode
  readonly wet: GainNode
  room: Room
}

const buses = new WeakMap<BaseAudioContext, Bus>()
function busOf(context: BaseAudioContext): Bus {
  const made = buses.get(context)
  if (made) return made
  const limiter = context.createDynamicsCompressor()
  limiter.threshold.value = LIMITER.threshold
  limiter.knee.value = LIMITER.knee
  limiter.ratio.value = LIMITER.ratio
  limiter.attack.value = LIMITER.attack
  limiter.release.value = LIMITER.release
  limiter.connect(context.destination)
  const input = context.createGain()
  const reverb = context.createConvolver()
  const wet = context.createGain()
  wet.gain.value = 0
  input.connect(limiter)
  reverb.connect(wet).connect(limiter)
  const bus: Bus = { input, reverb, wet, room: 'off' }
  buses.set(context, bus)
  return bus
}
const outputOf = (context: BaseAudioContext): AudioNode => busOf(context).input

const panners = new WeakMap<BaseAudioContext, Map<number, StereoPannerNode>>()

function pannerOf(context: BaseAudioContext, pan: number): AudioNode | undefined {
  if (pan === 0) return undefined
  const kept = panners.get(context) ?? new Map<number, StereoPannerNode>()
  panners.set(context, kept)
  const was = kept.get(pan)
  if (was) return was
  const panner = context.createStereoPanner()
  panner.pan.value = Math.max(-1, Math.min(1, pan))
  panner.connect(outputOf(context))
  kept.set(pan, panner)
  return panner
}

const CONCERT_A = 440
const centsFrom = (hz: number): number => 1200 * Math.log2(hz / CONCERT_A)

function setRoom(context: BaseAudioContext, room: Room): void {
  const bus = busOf(context)
  const was = bus.room
  if (was === room) return
  bus.room = room
  if (room === 'off') {
    bus.input.disconnect(bus.reverb)
    bus.wet.gain.value = 0
    return
  }
  if (was === 'off') bus.input.connect(bus.reverb)
  const sound = ROOM_SOUND[room]
  bus.reverb.buffer = roomImpulse(context, sound.tail)
  bus.wet.gain.value = sound.wet
}

interface Voice {
  readonly sources: readonly AudioScheduledSourceNode[]
  readonly output: GainNode
  readonly release?: (at: number) => void
}

function recordedVoice(sampled: SamplerVoice, ended: () => void): Voice {
  sampled.source.onended = ended
  return {
    sources: [sampled.source],
    output: sampled.output,
    release: (at) => sampled.release(at),
  }
}

type Render<S> = (
  context: AudioContext,
  sound: S,
  at: number,
  gain: number,
  ended: () => void,
) => Voice

function partials(context: AudioContext, frequency: number, filter: AudioNode, at: number) {
  return PARTIALS.map(({ multiple, type, level }) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = type
    oscillator.frequency.value = frequency * multiple
    gain.gain.value = level
    oscillator.connect(gain).connect(filter)
    oscillator.start(at)
    return oscillator
  })
}

const DAMPING = 0.04
const STOP_FADE = 0.015

const BOUNCE_STRETCH = 10
const DAMPED = 0.25
const SOFT_TONE = { over: 6, lowest: 900, highest: 4000, q: 0.5 } as const

const playNote: Render<NoteSound> = (context, note, at, gain, ended) => {
  const frequency = frequencyOf(note.midi) * 2 ** ((note.cents ?? 0) / 1200)
  const decay = stringDecay(note.midi)
  const end = at + note.duration
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(Math.min(7000, frequency * 9), at)
  filter.frequency.setTargetAtTime(Math.max(300, frequency * 2), at, decay)
  const envelope = context.createGain()
  const peak = Math.max(SILENT, note.velocity * gain)
  envelope.gain.setValueAtTime(SILENT, at)
  envelope.gain.exponentialRampToValueAtTime(peak, at + 0.008)
  envelope.gain.setTargetAtTime(SILENT, at + 0.008, decay)
  envelope.gain.setTargetAtTime(SILENT, end, DAMPING)
  const sources = partials(context, frequency, filter, at)
  for (const source of sources) source.stop(end + DAMPED)
  if (sources[0]) sources[0].onended = ended
  filter.connect(envelope).connect(outputOf(context))
  return { sources, output: envelope }
}

function dampedAt({ sources, output }: Voice, at: number) {
  output.gain.cancelScheduledValues(at)
  output.gain.setTargetAtTime(SILENT, at, DAMPING)
  for (const source of sources) source.stop(at + DAMPED)
}

function softTone(context: AudioContext, key: Midi): BiquadFilterNode {
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = Math.min(
    SOFT_TONE.highest,
    Math.max(SOFT_TONE.lowest, frequencyOf(key) * SOFT_TONE.over),
  )
  filter.Q.value = SOFT_TONE.q
  filter.connect(outputOf(context))
  return filter
}

function holdNote(context: AudioContext, key: Midi, gain: number, destination: AudioNode): Voice {
  const at = context.currentTime
  const frequency = frequencyOf(key)
  const decay = stringDecay(key)
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(Math.min(7000, frequency * 9), at)
  filter.frequency.setTargetAtTime(Math.max(300, frequency * 2), at, decay)
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(SILENT, at)
  envelope.gain.exponentialRampToValueAtTime(Math.max(SILENT, gain), at + 0.008)
  envelope.gain.setTargetAtTime(SILENT, at + 0.008, decay)
  const sources = partials(context, frequency, filter, at)
  filter.connect(envelope).connect(destination)
  return { sources, output: envelope }
}

function damped(context: AudioContext, { sources, output }: Voice) {
  const at = context.currentTime
  const level = output.gain.value
  output.gain.cancelScheduledValues(at)
  output.gain.setValueAtTime(level, at)
  output.gain.setTargetAtTime(SILENT, at, DAMPING)
  for (const source of sources) source.stop(at + DAMPED)
}

const CLICK_PEAK = { accent: 0.32, beat: 0.22 } as const

function tone(
  context: AudioContext,
  {
    hz,
    peak,
    length,
    type = 'sine',
    drop,
  }: { hz: number; peak: number; length: number; type?: OscillatorType; drop?: number },
  at: number,
  ended: () => void,
): Voice {
  const oscillator = context.createOscillator()
  const envelope = context.createGain()
  oscillator.type = type
  oscillator.frequency.setValueAtTime(hz, at)
  if (drop) oscillator.frequency.exponentialRampToValueAtTime(drop, at + length * 0.6)
  envelope.gain.setValueAtTime(SILENT, at)
  envelope.gain.exponentialRampToValueAtTime(Math.max(SILENT, peak), at + 0.002)
  envelope.gain.exponentialRampToValueAtTime(SILENT, at + length)
  oscillator.connect(envelope).connect(outputOf(context))
  oscillator.start(at)
  oscillator.stop(at + length + 0.01)
  oscillator.onended = ended
  return { sources: [oscillator], output: envelope }
}

const noises = new WeakMap<AudioContext, AudioBuffer>()
function noiseOf(context: AudioContext): AudioBuffer {
  const made = noises.get(context)
  if (made) return made
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
  noises.set(context, buffer)
  return buffer
}

function noise(
  context: AudioContext,
  {
    hz,
    peak,
    length,
    type = 'highpass',
    q,
  }: { hz: number; peak: number; length: number; type?: BiquadFilterType; q?: number },
  at: number,
): Voice {
  const source = context.createBufferSource()
  source.buffer = noiseOf(context)
  const filter = context.createBiquadFilter()
  filter.type = type
  filter.frequency.value = hz
  if (q !== undefined) filter.Q.value = q
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(SILENT, at)
  envelope.gain.exponentialRampToValueAtTime(Math.max(SILENT, peak), at + 0.001)
  envelope.gain.exponentialRampToValueAtTime(SILENT, at + length)
  source.connect(filter).connect(envelope).connect(outputOf(context))
  source.start(at, Math.random() * 0.5)
  source.stop(at + length + 0.01)
  return { sources: [source], output: envelope }
}

function together(ended: () => void, first: Voice, ...rest: readonly Voice[]): Voice {
  const [source] = first.sources
  if (source) source.onended = ended
  return {
    sources: [...first.sources, ...rest.flatMap((voice) => voice.sources)],
    output: first.output,
  }
}

const none = () => undefined

const playClick: Render<ClickSound> = (context, click, at, gain, ended) => {
  const peak = (click.accent ? CLICK_PEAK.accent : CLICK_PEAK.beat) * gain
  const hz = click.accent ? 2000 : 1000
  return together(
    ended,
    tone(context, { hz, peak, length: 0.06, type: 'triangle' }, at, none),
    noise(context, { hz, peak: peak * 0.5, length: 0.012, type: 'bandpass', q: 3 }, at),
  )
}

const playBeep: Render<ClickSound> = (context, beep, at, gain, ended) =>
  tone(
    context,
    { hz: beep.accent ? 1760 : 880, peak: (beep.accent ? 0.3 : 0.22) * gain, length: 0.12 },
    at,
    ended,
  )

const playKick: Render<ClickSound> = (context, kick, at, gain, ended) => {
  const peak = (kick.accent ? 1 : 0.85) * gain
  return together(
    ended,
    tone(context, { hz: 120, drop: 40, peak, length: 0.4 }, at, none),
    noise(context, { hz: 3000, peak: peak * 0.15, length: 0.008, type: 'lowpass' }, at),
  )
}

const playSnare: Render<ClickSound> = (context, snare, at, gain, ended) => {
  const peak = (snare.accent ? 0.6 : 0.5) * gain
  return together(
    ended,
    noise(context, { hz: 2500, peak, length: 0.2, type: 'bandpass', q: 0.7 }, at),
    tone(
      context,
      { hz: 220, drop: 160, peak: peak * 0.7, length: 0.1, type: 'triangle' },
      at,
      none,
    ),
  )
}

const playHat: Render<ClickSound> = (context, hat, at, gain, ended) =>
  together(
    ended,
    noise(context, { hz: 8000, peak: (hat.accent ? 0.22 : 0.16) * gain, length: 0.05 }, at),
  )

const RECORDED_PEAK: Readonly<
  Record<RecordedSound, { readonly beat: number; readonly accent: number; readonly rate: number }>
> = {
  click: { beat: 0.5, accent: 0.6, rate: 1.5 },
  kick: { beat: 0.9, accent: 1, rate: 1 },
  snare: { beat: 0.7, accent: 0.8, rate: 1 },
  hat: { beat: 0.3, accent: 0.38, rate: 1 },
}

function playRecorded(
  context: AudioContext,
  buffer: AudioBuffer,
  sound: RecordedSound,
  click: ClickSound,
  at: number,
  gain: number,
  ended: () => void,
): Voice {
  const { beat, accent, rate } = RECORDED_PEAK[sound]
  const source = context.createBufferSource()
  source.buffer = buffer
  if (click.accent) source.playbackRate.value = rate
  const output = context.createGain()
  output.gain.value = (click.accent ? accent : beat) * gain
  source.connect(output).connect(outputOf(context))
  source.start(at)
  source.onended = ended
  return { sources: [source], output }
}

const DRUM_STAND_IN: Readonly<Record<KitPiece, ClickVoice>> = {
  kick: 'kick',
  snare: 'snare',
  rim: 'snare',
  hatClosed: 'hat',
  hatOpen: 'hat',
  hatPedal: 'hat',
  ride: 'hat',
  rideBell: 'hat',
  crash: 'hat',
  tomHigh: 'kick',
  tomMid: 'kick',
  tomFloor: 'kick',
}

const drumStandIn = (drum: DrumSound): ClickSound & { voice: ClickVoice } => ({
  kind: 'click',
  at: drum.at,
  accent: drum.velocity >= 0.8,
  voice: DRUM_STAND_IN[drum.piece],
})

const CLICK_VOICES: Readonly<Record<ClickVoice, Render<ClickSound>>> = {
  click: playClick,
  beep: playBeep,
  kick: playKick,
  snare: playSnare,
  hat: playHat,
}

const browserContext = (): AudioContext | null =>
  typeof AudioContext === 'function' ? new AudioContext() : null

const animationFrame = (look: () => void) => void requestAnimationFrame(look)

const browserActivated = () => navigator.userActivation?.hasBeenActive ?? true

interface AudioPage {
  visible(): boolean
  onShown(shown: () => void): void
  onHidden(hidden: () => void): void
  onRerouted(rerouted: () => void): void
}

const browserPage: AudioPage = {
  visible: () => typeof document !== 'undefined' && document.visibilityState === 'visible',
  onShown(shown) {
    if (typeof window === 'undefined') return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') shown()
    })
    window.addEventListener('pageshow', shown)
    window.addEventListener('focus', shown)
  },
  onHidden(hidden) {
    if (typeof document === 'undefined') return
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') hidden()
    })
  },
  onRerouted(rerouted) {
    navigator.mediaDevices?.addEventListener('devicechange', rerouted)
  },
}

const playbackSession = () => {
  if (navigator.audioSession?.type === 'auto') navigator.audioSession.type = 'playback'
}

const WATCH_MS = 1000
const STILL = 0.05
const STILL_WATCHES = 2
const RENEW_WATCHES = 4
const WATCH_FULL = 0.75
const REST_AFTER_MS = 30_000

const SOUNDS_WAIT = 1500
const FIRST_SOUND_WAIT = 300

function within(promise: Promise<void>, ms: number): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined
  return Promise.race([
    promise,
    new Promise<void>((resolve) => (timer = setTimeout(resolve, ms))),
  ]).finally(() => clearTimeout(timer))
}

const heldBack = (context: AudioContext) =>
  context.state === 'suspended' || context.state === 'interrupted'

const recordingFiles = new Map<string, Promise<ArrayBuffer | null>>()
const fetchRecording = (src: string): Promise<ArrayBuffer | null> => {
  const known = recordingFiles.get(src)
  if (known) return known
  const fetched = recordingBytes(src)
    .catch(() => null)
    .then((bytes) => {
      if (!bytes) recordingFiles.delete(src)
      return bytes
    })
  recordingFiles.set(src, fetched)
  return fetched
}

const onPhone = () => !hasFinePointer()

async function stretchVoice(context: AudioContext, src: string): Promise<RecordingVoice | null> {
  const [{ default: SignalsmithStretch }, bytes] = await Promise.all([
    import('signalsmith-stretch'),
    fetchRecording(src),
  ])
  if (!bytes) return null
  const file = await context.decodeAudioData(bytes.slice(0)).catch(() => null)
  if (!file) return null
  const node = await SignalsmithStretch(context, {
    numberOfInputs: 0,
    numberOfOutputs: 1,
    outputChannelCount: [file.numberOfChannels],
  }).catch(() => null)
  if (!node) return null
  if (onPhone()) await node.configure({ blockMs: null, preset: 'cheaper' })
  await node.addBuffers(
    Array.from({ length: file.numberOfChannels }, (_, channel) => file.getChannelData(channel)),
  )
  const gain = context.createGain()
  node.connect(gain).connect(outputOf(context))
  return {
    play: ({ output, input, rate, semitones }) =>
      void node.schedule({ output, input, rate, semitones, active: true }),
    pause: (output) => void node.schedule({ output, active: false }),
    volume: (level) => {
      gain.gain.value = level
    },
  }
}

export function createWebAudioOutput({
  createContext = browserContext,
  frame = animationFrame,
  makeVoice = stretchVoice,
  pageNow = () => performance.now(),
  activated = browserActivated,
  loadSound = fetchSound,
  loadSamples = (context) => createSampleLoader({ context }),
  page = browserPage,
  watcher = pageTicker(WATCH_MS),
  onStuck = () => undefined,
}: {
  createContext?: () => AudioContext | null
  frame?: (look: () => void) => void
  makeVoice?: (context: AudioContext, src: string) => Promise<RecordingVoice | null>
  pageNow?: () => number
  activated?: () => boolean
  loadSound?: LoadSound
  loadSamples?: (context: AudioContext) => SampleLoader
  page?: AudioPage
  watcher?: Ticker
  onStuck?: () => void
} = {}): AudioOutput {
  let context: AudioContext | null | undefined
  let room: Room = 'off'
  let instruments: Instruments | null = null
  let samples: SampleLoader | null = null
  const voices = new Set<Voice>()
  const recorded = createRecordedSounds(loadSound)
  const strings = new Map<string, { readonly voice: Voice; readonly end: number }>()
  const held = new Map<Midi, Voice>()

  let stalled = false
  let ran = false
  let watched: { readonly audio: number; readonly page: number } | null = null
  let stillWatches = 0
  let unwatch: (() => void) | null = null

  let cents = 0
  let keyboard: KeyboardSound = 'piano'
  let lean = false
  const openContext = (): AudioContext | null => {
    if (context?.state === 'closed') renew()
    if (context === undefined) {
      context = createContext()
      if (context) {
        context.onstatechange = wake
        void recorded.ready(context)
        samples = loadSamples(context)
        instruments = createInstruments(
          context,
          samples,
          outputOf(context),
          () => cents,
          () => keyboard,
        )
        setRoom(context, lean ? 'off' : room)
      }
    }
    return context
  }

  const startContext = (): AudioContext | null => {
    if (stalled && !busy()) renew()
    return openContext()
  }

  const renew = () => {
    const old = context
    if (!old) return
    old.onstatechange = null
    if (old.state !== 'closed') void old.close().catch(none)
    recordings.stop()
    recordings = makeRecordings()
    lookahead.clear()
    keys.clear()
    voices.clear()
    strings.clear()
    held.clear()
    context = undefined
    instruments = null
    samples = null
    stalled = false
    ran = false
    watched = null
    stillWatches = 0
  }

  const busy = () => voices.size > 0 || held.size > 0 || lookahead.pending > 0 || recordings.playing

  const look = () => {
    const audio = context
    if (!audio || !busy()) {
      unwatch?.()
      unwatch = null
      watched = null
      stillWatches = 0
      return
    }
    if (!page.visible()) {
      watched = null
      return
    }
    if (heldBack(audio)) {
      watched = null
      if (activated()) void audio.resume().catch(none)
      return
    }
    if (audio.state !== 'running') return
    const moment = { audio: audio.currentTime, page: pageNow() }
    const before = watched
    watched = moment
    if (!before || moment.page - before.page < WATCH_MS * WATCH_FULL) return
    stillWatches = moment.audio - before.audio < STILL ? stillWatches + 1 : 0
    if (stillWatches === STILL_WATCHES)
      void audio
        .suspend()
        .then(() => audio.resume())
        .catch(none)
    else if (stillWatches >= RENEW_WATCHES && !stalled) {
      stalled = true
      onStuck()
    }
  }
  function watch() {
    if (!unwatch && context && busy()) unwatch = watcher(look)
  }
  function wake() {
    if (context?.state === 'running') ran = true
    look()
    watch()
  }
  let resting = false
  let untilRest: ReturnType<typeof setTimeout> | undefined
  const restSoon = () => {
    clearTimeout(untilRest)
    untilRest = setTimeout(() => {
      if (page.visible()) return
      if (busy()) return restSoon()
      if (context?.state !== 'running') return
      resting = true
      void context.suspend().catch(none)
    }, REST_AFTER_MS)
  }
  page.onHidden(restSoon)
  page.onShown(() => {
    clearTimeout(untilRest)
    if (resting && context) void context.resume().catch(none)
    resting = false
    wake()
  })
  page.onRerouted(() => {
    const audio = context
    if (!audio || audio.state !== 'running' || !busy()) return
    void audio
      .suspend()
      .then(() => audio.resume())
      .catch(none)
  })

  const render = (sound: Sound, at: number, gain: number, pan: number) => {
    if (gain <= 0) return
    if (sound.kind === 'pedal') return
    if (!context) return
    const ended = () => voices.delete(voice)
    let voice: Voice
    if (sound.kind === 'note') {
      const instrument = sound.instrument ?? keyboard
      const string = `${instrument}:${sound.midi}`
      const ringing = strings.get(string)
      if (ringing && ringing.end > at && voices.has(ringing.voice)) dampedAt(ringing.voice, at)
      const through = pannerOf(context, pan)
      const sampled =
        instruments?.note(instrument, sound.midi, sound.velocity, at, gain, through, sound.cents) ??
        (instrument === 'piano'
          ? null
          : instruments?.note('piano', sound.midi, sound.velocity, at, gain, through, sound.cents))
      if (sampled) {
        sampled.release(at + sound.duration)
        voice = recordedVoice(sampled, ended)
      } else voice = playNote(context, sound, at, gain, ended)
      strings.set(string, { voice, end: at + sound.duration })
    } else if (sound.kind === 'drum') {
      const sampled = instruments?.drum(
        sound.kit ?? 'sticks',
        sound.piece,
        sound.velocity,
        at,
        gain,
      )
      if (sampled) voice = recordedVoice(sampled, ended)
      else {
        const click = drumStandIn(sound)
        voice = CLICK_VOICES[click.voice](context, click, at, gain * sound.velocity, ended)
      }
    } else {
      const name = sound.voice ?? 'click'
      const buffer = isRecordedSound(name) ? recorded.buffer(context, name) : null
      voice =
        buffer && isRecordedSound(name)
          ? playRecorded(context, buffer, name, sound, at, gain * (sound.gain ?? 1), ended)
          : CLICK_VOICES[name](context, sound, at, gain * (sound.gain ?? 1), ended)
    }
    voices.add(voice)
    watch()
  }

  const now = () => context?.currentTime ?? 0
  const heard = () => (context ? context.currentTime - (context.outputLatency || 0) : 0)
  const heardPair = (): { readonly audio: number; readonly page: number } => {
    const stamp = context?.getOutputTimestamp()
    if (stamp?.contextTime !== undefined && stamp.performanceTime)
      return { audio: stamp.contextTime, page: stamp.performanceTime }
    return { audio: heard(), page: pageNow() }
  }
  const lookahead = createLookahead({ now, render, ticker: steadyTicker(25) })
  const keys = createSoundingKeys({ now, frame })
  const makeRecordings = () =>
    createRecordingPlayer({
      now,
      voiceFor: (src) => {
        const audio = openContext()
        return audio ? makeVoice(audio, src) : Promise.resolve(null)
      },
    })
  let recordings = makeRecordings()
  const voice = createLiveVoice({
    strike(key, gain, soft) {
      const audio = startContext()
      if (!audio) return
      playbackSession()
      if (heldBack(audio)) void audio.resume().catch(none)
      const level = soft ? SOFT_GAIN : 1
      const out = soft ? softTone(audio, key) : outputOf(audio)
      const sampled =
        instruments?.note(keyboard, key, gain, audio.currentTime, level, out) ??
        instruments?.note('piano', key, gain, audio.currentTime, level, out)
      held.set(
        key,
        sampled ? recordedVoice(sampled, none) : holdNote(audio, key, gain * level, out),
      )
      watch()
    },
    silence(key) {
      const sound = held.get(key)
      if (!context || !sound) return
      if (sound.release) sound.release(context.currentTime)
      else damped(context, sound)
      held.delete(key)
    },
    changed: keys.setLive,
  })

  return {
    room(next) {
      room = next
      if (context) setRoom(context, lean ? 'off' : next)
    },
    lean(on) {
      lean = on
      if (context) setRoom(context, on ? 'off' : room)
    },
    tune(hz) {
      cents = centsFrom(hz)
    },
    keyboard(next) {
      keyboard = next
      void instruments?.warmKeyboard()
    },
    async bounce(sounds, seconds, gain = () => 1) {
      const live = openContext()
      const loader = samples
      if (!live || !loader || typeof OfflineAudioContext === 'undefined') return null
      const offline = new OfflineAudioContext(
        2,
        Math.ceil(seconds * live.sampleRate),
        live.sampleRate,
      )
      setRoom(offline, room)
      const band = createInstruments(
        offline,
        loader,
        outputOf(offline),
        () => cents,
        () => keyboard,
      )
      await band.need(sounds)
      let missed = 0
      const strike = (sound: Sound) => {
        const level = gain(sound)
        if (level <= 0) return
        if (sound.kind === 'note') {
          const voice = band.note(
            sound.instrument ?? keyboard,
            sound.midi,
            sound.velocity,
            sound.at,
            level,
            undefined,
            sound.cents,
          )
          if (voice) voice.release(sound.at + sound.duration)
          else missed++
        } else if (
          sound.kind === 'drum' &&
          !band.drum(sound.kit ?? 'sticks', sound.piece, sound.velocity, sound.at, level)
        )
          missed++
      }
      const byTime = [...sounds].sort((a, b) => a.at - b.at)
      let next = 0
      const strikeUntil = (end: number) => {
        for (let sound = byTime[next]; sound && sound.at < end; sound = byTime[++next])
          strike(sound)
      }
      strikeUntil(BOUNCE_STRETCH)
      for (let at = BOUNCE_STRETCH; at < seconds; at += BOUNCE_STRETCH) {
        void offline.suspend(at).then(() => {
          strikeUntil(at + BOUNCE_STRETCH)
          return offline.resume()
        })
      }
      const rendered = await offline.startRendering()
      return missed === 0 ? rendered : null
    },
    async unlock() {
      const audio = startContext()
      if (audio && heldBack(audio) && activated()) {
        playbackSession()
        await audio.resume().catch(none)
      }
      void instruments?.warm()
      void instruments?.warmKeyboard()
      if (audio) await within(recorded.ready(audio), SOUNDS_WAIT)
    },
    prime() {
      const audio = startContext()
      if (audio && !ran && heldBack(audio) && activated()) void audio.resume().catch(none)
      void instruments?.warmLight()
    },
    play(sounds, at, gain, pan) {
      const audio = openContext()
      if (!audio) return NOTHING_PLAYED
      if (heldBack(audio)) {
        if (!activated()) return NOTHING_PLAYED
      }
      playbackSession()
      if (heldBack(audio)) void audio.resume().catch(none)
      const start = at ?? audio.currentTime + PLAY_DELAY
      void instruments?.need(sounds)
      lookahead.add(sounds, start, gain, pan)
      return keys.add(sounds, start)
    },
    async soundsReady() {
      const audio = startContext()
      if (!audio || !instruments) return
      const ready = Promise.all([recorded.ready(audio), instruments.warmLight()])
      await within(
        ready.then(() => undefined),
        FIRST_SOUND_WAIT,
      )
    },
    async need(sounds) {
      if (sounds.length === 0) return
      startContext()
      if (instruments) await within(instruments.need(sounds), SOUNDS_WAIT)
    },
    stop() {
      recordings.stop()
      lookahead.clear()
      keys.clear()
      if (!context) return
      const at = context.currentTime
      for (const { sources, output } of voices) {
        output.gain.cancelScheduledValues(at)
        output.gain.setValueAtTime(output.gain.value, at)
        output.gain.linearRampToValueAtTime(0, at + STOP_FADE)
        for (const source of sources) source.stop(at + STOP_FADE)
      }
      voices.clear()
      strings.clear()
    },
    press: voice.press,
    release: voice.release,
    pedal: voice.pedal,
    pedals: voice.pedals,
    loadRecording: (src) => void fetchRecording(src),
    playRecording(src, play, volume) {
      const audio = openContext()
      playbackSession()
      if (audio && heldBack(audio) && activated()) void audio.resume().catch(none)
      recordings.play(src, play, volume)
      watch()
    },
    now,
    audioTimeAt: (pageTime) => {
      if (!context) return pageTime / 1000
      const pair = heardPair()
      return pair.audio + (pageTime - pair.page) / 1000
    },
    sounding: keys.current,
    struck: keys.struck,
    live: keys.live,
    isPlaying: keys.isPlaying,
    onSounding: keys.subscribe,
  }
}
