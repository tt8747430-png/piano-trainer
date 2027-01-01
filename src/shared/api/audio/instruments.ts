import type { KeyboardSound, Midi, PitchedInstrument } from '@piano/music'
import type { DrumKit, KitPiece, Sound } from '@/shared/lib/schedule'
import type { SampleLoader } from './sample-loader'
import { createSampler, pianoRelease, type Sampler, type SamplerVoice } from './sampler'
import { SAMPLE_SETS } from './sample-files'

type SampledInstrument = Exclude<PitchedInstrument, 'piano'>

const LEVEL: Readonly<Record<PitchedInstrument | 'pianoLight', number>> = {
  piano: 1,
  pianoLight: 0.5,
  electricPiano: 0.5,
  organ: 0.35,
  churchOrgan: 0.5,
  bassElectric: 0.8,
  bassUpright: 0.8,
}
const DRUMS_LEVEL = 0.7

const BASS_RELEASE = 0.12
const ORGAN_RELEASE = 0.08

const RELEASE: Readonly<Record<SampledInstrument, (key: Midi) => number>> = {
  electricPiano: pianoRelease,
  organ: () => ORGAN_RELEASE,
  churchOrgan: () => ORGAN_RELEASE,
  bassElectric: () => BASS_RELEASE,
  bassUpright: () => BASS_RELEASE,
}

const KIT_SETS: Readonly<Record<DrumKit, string>> = {
  sticks: SAMPLE_SETS.drums,
  brushes: SAMPLE_SETS.brushes,
}

const WARM_RANGE = { low: 36, high: 96 } as const
const MIDDLE_C = 60

export interface Instruments {
  note(
    instrument: PitchedInstrument,
    key: Midi,
    velocity: number,
    at: number,
    gain: number,
    through?: AudioNode,
    cents?: number,
  ): SamplerVoice | null
  drum(
    kit: DrumKit,
    piece: KitPiece,
    velocity: number,
    at: number,
    gain: number,
  ): SamplerVoice | null
  need(sounds: readonly Sound[]): Promise<void>
  warmLight(): Promise<void>
  warm(): Promise<void>
  warmKeyboard(): Promise<void>
}

export function createInstruments(
  context: BaseAudioContext,
  loader: SampleLoader,
  destination: AudioNode,
  tuning: () => number = () => 0,
  keyboard: () => KeyboardSound = () => 'piano',
): Instruments {
  const grand = createSampler(context, loader, SAMPLE_SETS.piano, {
    release: pianoRelease,
    tuning,
  })
  const light = createSampler(context, loader, SAMPLE_SETS.pianoLight, {
    release: pianoRelease,
    tuning,
  })
  const sampled: Partial<Record<SampledInstrument, Sampler>> = {}
  const kits: Partial<Record<DrumKit, Sampler>> = {}
  let warmed: Promise<void> | undefined
  let lightWarmed: Promise<void> | undefined
  const samplerOf = (instrument: SampledInstrument) =>
    (sampled[instrument] ??= createSampler(context, loader, SAMPLE_SETS[instrument], {
      release: RELEASE[instrument],
      tuning,
    }))
  const kitOf = (kit: DrumKit) =>
    (kits[kit] ??= createSampler(context, loader, KIT_SETS[kit], {
      oneVoiceAKey: false,
      chokes: { hatClosed: ['hatOpen'], hatPedal: ['hatOpen'] },
    }))

  return {
    note: (instrument, key, velocity, at, gain, through = destination, cents = 0) =>
      instrument === 'piano'
        ? (grand.start(key, velocity, at, gain * LEVEL.piano, through, cents) ??
          light.start(key, velocity, at, gain * LEVEL.pianoLight, through, cents))
        : samplerOf(instrument).start(key, velocity, at, gain * LEVEL[instrument], through, cents),
    drum: (kit, piece, velocity, at, gain) =>
      kitOf(kit).start(piece, velocity, at, gain * DRUMS_LEVEL, destination),
    async need(sounds) {
      const loads: Promise<void>[] = []
      for (const sound of sounds) {
        if (sound.kind === 'drum')
          loads.push(kitOf(sound.kit ?? 'sticks').need(sound.piece, sound.velocity))
        if (sound.kind !== 'note') continue
        const instrument = sound.instrument ?? keyboard()
        loads.push(
          (instrument === 'piano' ? grand : samplerOf(instrument)).need(sound.midi, sound.velocity),
        )
      }
      await Promise.all(loads)
    },
    warmLight,
    warm,
    warmKeyboard,
  }

  async function warmKeyboard() {
    const instrument = keyboard()
    if (instrument === 'piano') return
    const manifest = await loader.manifest(SAMPLE_SETS[instrument])
    await Promise.all(
      (manifest?.samples ?? []).map((sample) =>
        loader.load(loader.urlOf(SAMPLE_SETS[instrument], sample.file)),
      ),
    )
  }

  function warmLight() {
    return (lightWarmed ??= loadLight().then((found) => {
      if (!found) lightWarmed = undefined
    }))
  }

  async function loadLight() {
    const manifest = await loader.manifest(SAMPLE_SETS.pianoLight)
    await Promise.all(
      (manifest?.samples ?? []).map((sample) =>
        loader.load(loader.urlOf(SAMPLE_SETS.pianoLight, sample.file)),
      ),
    )
    return manifest !== null
  }

  function warm() {
    return (warmed ??= warmUp().then((found) => {
      if (!found) warmed = undefined
    }))
  }

  async function warmUp() {
    await warmLight()
    const grandSet = await loader.manifest(SAMPLE_SETS.piano)
    if (!grandSet) return false
    const fromMiddle = grandSet.samples.toSorted(
      (a, b) => Math.abs((a.midi ?? 0) - MIDDLE_C) - Math.abs((b.midi ?? 0) - MIDDLE_C),
    )
    for (const sample of fromMiddle) {
      const midi = sample.midi ?? 0
      if (sample.layer === 'mp' && midi >= WARM_RANGE.low && midi <= WARM_RANGE.high)
        await loader.load(loader.urlOf(SAMPLE_SETS.piano, sample.file))
    }
    await loader.prefetch(fromMiddle.map((sample) => loader.urlOf(SAMPLE_SETS.piano, sample.file)))
    return true
  }
}
