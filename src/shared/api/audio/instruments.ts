import type { Midi } from '@/shared/lib/music'
import type { KitPiece, PitchedInstrument, Sound } from '@/shared/lib/schedule'
import type { SampleLoader } from './sample-loader'
import { createSampler, pianoRelease, type Sampler, type SamplerVoice } from './sampler'

export const SAMPLE_SETS = {
  piano: 'piano',
  pianoLight: 'piano-light',
  bassElectric: 'bass-electric',
  bassUpright: 'bass-upright',
  drums: 'drums',
} as const

const LEVEL = { piano: 1, pianoLight: 0.5, bass: 0.8, drums: 0.7 } as const

const BASS_RELEASE = 0.12

const WARM_RANGE = { low: 36, high: 96 } as const
const MIDDLE_C = 60

export interface Instruments {
  piano(
    key: Midi,
    velocity: number,
    at: number,
    gain: number,
    through?: AudioNode,
    cents?: number,
  ): SamplerVoice | null
  bass(
    instrument: Exclude<PitchedInstrument, 'piano'>,
    key: Midi,
    velocity: number,
    at: number,
    gain: number,
    cents?: number,
  ): SamplerVoice | null
  drum(piece: KitPiece, velocity: number, at: number, gain: number): SamplerVoice | null
  need(sounds: readonly Sound[]): Promise<void>
  warm(): Promise<void>
}

export function createInstruments(
  context: BaseAudioContext,
  loader: SampleLoader,
  destination: AudioNode,
  tuning: () => number = () => 0,
): Instruments {
  const grand = createSampler(context, loader, SAMPLE_SETS.piano, {
    release: pianoRelease,
    tuning,
  })
  const light = createSampler(context, loader, SAMPLE_SETS.pianoLight, {
    release: pianoRelease,
    tuning,
  })
  const basses: Record<Exclude<PitchedInstrument, 'piano'>, Sampler | undefined> = {
    bassElectric: undefined,
    bassUpright: undefined,
  }
  let kit: Sampler | undefined
  let warmed: Promise<void> | undefined
  const bassOf = (instrument: Exclude<PitchedInstrument, 'piano'>) =>
    (basses[instrument] ??= createSampler(context, loader, SAMPLE_SETS[instrument], {
      release: () => BASS_RELEASE,
      tuning,
    }))
  const kitOf = () =>
    (kit ??= createSampler(context, loader, SAMPLE_SETS.drums, {
      oneVoiceAKey: false,
      chokes: { hatClosed: ['hatOpen'], hatPedal: ['hatOpen'] },
    }))

  return {
    piano: (key, velocity, at, gain, through = destination, cents = 0) =>
      grand.start(key, velocity, at, gain * LEVEL.piano, through, cents) ??
      light.start(key, velocity, at, gain * LEVEL.pianoLight, through, cents),
    bass: (instrument, key, velocity, at, gain, cents = 0) =>
      bassOf(instrument).start(key, velocity, at, gain * LEVEL.bass, destination, cents),
    drum: (piece, velocity, at, gain) =>
      kitOf().start(piece, velocity, at, gain * LEVEL.drums, destination),
    async need(sounds) {
      const loads: Promise<void>[] = []
      for (const sound of sounds) {
        if (sound.kind === 'drum') loads.push(kitOf().need(sound.piece, sound.velocity))
        if (sound.kind !== 'note') continue
        const instrument = sound.instrument ?? 'piano'
        loads.push(
          (instrument === 'piano' ? grand : bassOf(instrument)).need(sound.midi, sound.velocity),
        )
      }
      await Promise.all(loads)
    },
    warm: () => (warmed ??= warmUp()),
  }

  async function warmUp() {
    const manifest = await loader.manifest(SAMPLE_SETS.pianoLight)
    await Promise.all(
      (manifest?.samples ?? []).map((sample) =>
        loader.load(loader.urlOf(SAMPLE_SETS.pianoLight, sample.file)),
      ),
    )
    const grandSet = await loader.manifest(SAMPLE_SETS.piano)
    if (!grandSet) return
    const fromMiddle = grandSet.samples.toSorted(
      (a, b) => Math.abs((a.midi ?? 0) - MIDDLE_C) - Math.abs((b.midi ?? 0) - MIDDLE_C),
    )
    for (const sample of fromMiddle) {
      const midi = sample.midi ?? 0
      if (sample.layer === 'mp' && midi >= WARM_RANGE.low && midi <= WARM_RANGE.high)
        await loader.load(loader.urlOf(SAMPLE_SETS.piano, sample.file))
    }
    await loader.prefetch(fromMiddle.map((sample) => loader.urlOf(SAMPLE_SETS.piano, sample.file)))
  }
}
