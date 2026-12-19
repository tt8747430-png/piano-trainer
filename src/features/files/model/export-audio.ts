import type { AudioOutput } from '@/shared/api/audio'
import { downloadFile, FILE_FORMATS, fileTitle } from '@/shared/lib'
import { audibleHands, schedule, type Sound } from '@/shared/lib/schedule'
import { wavFile } from '@/shared/lib/wav'
import type { PlayedMusic } from './export-midi'

const RING_OUT_SECONDS = 2

type AudioExport =
  | { readonly ok: true }
  | { readonly ok: false; readonly problem: 'unavailable' }
  | { readonly ok: false; readonly problem: 'failed'; readonly error: unknown }

type Heard = Pick<PlayedMusic, 'performance' | 'tempo'>

export interface HeardMusic extends Heard {
  readonly title: string
  readonly followedBy?: readonly Heard[]
}

const BETWEEN_MOVEMENTS_SECONDS = 3

export function heardInOrder(
  movements: readonly Heard[],
  click = false,
): { readonly sounds: Sound[]; readonly end: number } {
  let start = 0
  const sounds: Sound[] = []
  let end = 0
  for (const { performance, tempo } of movements) {
    const scheduled = schedule(performance, { tempo, hands: audibleHands('both'), clicks: click })
    sounds.push(...scheduled.sounds.map((sound) => ({ ...sound, at: sound.at + start })))
    end = start + scheduled.end
    start = end + BETWEEN_MOVEMENTS_SECONDS
  }
  return { sounds, end }
}

export async function exportAudio(
  audio: AudioOutput,
  { performance, title, tempo, followedBy = [] }: HeardMusic,
  click = false,
): Promise<AudioExport> {
  const { sounds, end } = heardInOrder([{ performance, tempo }, ...followedBy], click)
  let rendered: AudioBuffer | null
  try {
    rendered = await audio.bounce(sounds, end + RING_OUT_SECONDS)
  } catch (error) {
    return { ok: false, problem: 'failed', error }
  }
  if (!rendered) return { ok: false, problem: 'unavailable' }
  const channels = Array.from({ length: rendered.numberOfChannels }, (_, at) =>
    rendered.getChannelData(at),
  )
  downloadFile(wavFile(channels, rendered.sampleRate), fileTitle(title), FILE_FORMATS.wav)
  return { ok: true }
}
