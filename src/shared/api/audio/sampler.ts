import type { Midi } from '@piano/music'
import type { SampleLoader } from './sample-loader'
import { layerFor, type SampleFile, type SampleLayer, type SampleManifest } from './sample-manifest'

type SamplerKey = Midi | string

export interface SamplerVoice {
  readonly source: AudioBufferSourceNode
  readonly output: GainNode
  release(at: number, seconds?: number): void
}

export interface Sampler {
  loaded(): Promise<boolean>
  ready(key: SamplerKey, velocity: number): boolean
  need(key: SamplerKey, velocity: number): Promise<void>
  start(
    key: SamplerKey,
    velocity: number,
    at: number,
    gain: number,
    destination: AudioNode,
    cents?: number,
  ): SamplerVoice | null
}

export function pianoRelease(key: Midi): number {
  const low = 48
  const high = 72
  if (key <= low) return 0.6
  if (key >= high) return 0.25
  return 0.6 - ((key - low) / (high - low)) * 0.35
}

const CUT = 0.05
const LAYER_FLOOR = 0.55

function levelIn(layers: readonly SampleLayer[], layer: SampleLayer, velocity: number): number {
  const below = layers[layers.indexOf(layer) - 1]?.upTo ?? 0
  const span = layer.upTo - below
  const place = span > 0 ? Math.min(1, Math.max(0, (velocity - below) / span)) : 1
  return LAYER_FLOOR + (1 - LAYER_FLOOR) * place
}

function fileFor(
  samples: readonly SampleFile[],
  layer: string,
  key: SamplerKey,
): SampleFile | undefined {
  const inLayer = samples.filter((sample) => sample.layer === layer)
  if (typeof key === 'string') return inLayer.find((sample) => sample.voice === key)
  let best: SampleFile | undefined
  for (const sample of inLayer) {
    if (sample.midi === undefined) continue
    if (!best || Math.abs(sample.midi - key) < Math.abs((best.midi ?? 0) - key)) best = sample
  }
  return best
}

function layersFrom(layers: readonly SampleLayer[], own: SampleLayer): readonly SampleLayer[] {
  const at = layers.indexOf(own)
  return layers.toSorted(
    (a, b) => Math.abs(layers.indexOf(a) - at) - Math.abs(layers.indexOf(b) - at),
  )
}

export function createSampler(
  context: BaseAudioContext,
  loader: SampleLoader,
  instrument: string,
  {
    release = () => CUT,
    chokes = {},
    oneVoiceAKey = true,
    tuning = () => 0,
  }: {
    tuning?: () => number
    release?: (key: Midi) => number
    chokes?: Readonly<Record<string, readonly string[]>>
    oneVoiceAKey?: boolean
  } = {},
): Sampler {
  let manifest: SampleManifest | null = null
  const read = async () => {
    manifest ??= await loader.manifest(instrument)
    return manifest !== null
  }
  void read()
  const ringing = new Map<SamplerKey, { voice: SamplerVoice; starts: number; stops: number }>()

  const urlOf = (sample: SampleFile) => loader.urlOf(instrument, sample.file)
  const wanted = (key: SamplerKey, velocity: number) =>
    manifest ? fileFor(manifest.samples, layerFor(manifest.layers, velocity).name, key) : undefined

  const cut = (key: SamplerKey, at: number) => {
    const held = ringing.get(key)
    if (held && held.starts <= at && held.stops > at) held.voice.release(at, CUT)
  }

  return {
    loaded: read,
    ready(key, velocity) {
      const sample = wanted(key, velocity)
      return sample !== undefined && loader.buffer(urlOf(sample)) !== null
    },
    async need(key, velocity) {
      if (!(await read())) return
      const sample = wanted(key, velocity)
      if (sample) await loader.load(urlOf(sample))
    },
    start(key, velocity, at, gain, destination, cents = 0) {
      if (!manifest) {
        void read()
        return null
      }
      const own = layerFor(manifest.layers, velocity)
      const ownFile = fileFor(manifest.samples, own.name, key)
      if (ownFile && !loader.buffer(urlOf(ownFile))) void loader.load(urlOf(ownFile))
      let chosen: { sample: SampleFile; buffer: AudioBuffer } | undefined
      for (const layer of layersFrom(manifest.layers, own)) {
        const sample = fileFor(manifest.samples, layer.name, key)
        const buffer = sample ? loader.buffer(urlOf(sample)) : null
        if (sample && buffer) {
          chosen = { sample, buffer }
          break
        }
      }
      if (!chosen) return null
      if (oneVoiceAKey) cut(key, at)
      for (const choked of chokes[String(key)] ?? []) cut(choked, at)

      const source = context.createBufferSource()
      source.buffer = chosen.buffer
      const { loop } = chosen.sample
      if (loop && loop.end <= chosen.buffer.duration) {
        source.loop = true
        source.loopStart = loop.start
        source.loopEnd = loop.end
      }
      const semitones =
        typeof key === 'number' && chosen.sample.midi !== undefined ? key - chosen.sample.midi : 0
      source.playbackRate.value =
        2 ** (semitones / 12 + (chosen.sample.tune + tuning() + cents) / 1200)
      const output = context.createGain()
      output.gain.value = gain * levelIn(manifest.layers, own, velocity)
      source.connect(output).connect(destination)
      source.start(at)
      const held = {
        starts: at,
        stops: Infinity,
        voice: {
          source,
          output,
          release(when: number, seconds = typeof key === 'number' ? release(key) : CUT) {
            if (when >= held.stops) return
            held.stops = when + seconds
            output.gain.cancelScheduledValues(when)
            output.gain.setTargetAtTime(0, when, seconds / 5)
            source.stop(when + seconds)
          },
        },
      }
      const coming = ringing.get(key)
      if (oneVoiceAKey && coming && coming.starts > at) held.voice.release(coming.starts, CUT)
      else ringing.set(key, held)
      return held.voice
    },
  }
}
