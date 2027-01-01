import type { AudioOutput, SoundGain } from '@/shared/api/audio'
import { downloadFile, FILE_FORMATS, fileTitle } from '@/shared/lib'
import { audibleHands, schedule, type Sound } from '@/shared/lib/schedule'
import { wavFile } from '@/shared/lib/wav'
import type { PlayedMusic } from './export-midi'

const RING_OUT_SECONDS = 2

export class AudioUnavailableError extends Error {
  override readonly name = 'AudioUnavailableError'
}

export interface Recording {
  readonly sounds: readonly Sound[]
  readonly seconds: number
  readonly gain?: SoundGain
}

type Heard = Pick<PlayedMusic, 'performance' | 'tempo'>

export interface HeardMusic extends Heard {
  readonly title: string
  readonly followedBy?: readonly Heard[]
}

const BETWEEN_MOVEMENTS_SECONDS = 3

export function heardInOrder(
  movements: readonly Heard[],
  click = false,
): Pick<Recording, 'sounds' | 'seconds'> {
  let start = 0
  const sounds: Sound[] = []
  let end = 0
  for (const { performance, tempo } of movements) {
    const scheduled = schedule(performance, {
      tempo,
      hands: audibleHands('both'),
      metronome: click,
    })
    sounds.push(...scheduled.sounds.map((sound) => ({ ...sound, at: sound.at + start })))
    end = start + scheduled.end
    start = end + BETWEEN_MOVEMENTS_SECONDS
  }
  return { sounds, seconds: end + RING_OUT_SECONDS }
}

export async function bounced(
  audio: Pick<AudioOutput, 'bounce'>,
  { sounds, seconds, gain }: Recording,
): Promise<{ readonly channels: readonly Float32Array[]; readonly sampleRate: number }> {
  const rendered = await audio.bounce(sounds, seconds, gain)
  if (!rendered) throw new AudioUnavailableError('The samples of the song did not load')
  return {
    channels: Array.from({ length: rendered.numberOfChannels }, (_, at) =>
      rendered.getChannelData(at),
    ),
    sampleRate: rendered.sampleRate,
  }
}

export async function exportAudio(
  audio: Pick<AudioOutput, 'bounce'>,
  recording: Recording,
  title: string,
): Promise<void> {
  const { channels, sampleRate } = await bounced(audio, recording)
  downloadFile(wavFile(channels, sampleRate), fileTitle(title), FILE_FORMATS.wav)
}
