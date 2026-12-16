import type { AudioOutput } from '@/shared/api/audio'
import { downloadFile, FILE_FORMATS, fileTitle } from '@/shared/lib'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { wavFile } from '@/shared/lib/wav'
import type { PlayedMusic } from './export-midi'

const RING_OUT_SECONDS = 2

export type HeardMusic = Pick<PlayedMusic, 'performance' | 'title' | 'tempo'>

export async function exportAudio(
  audio: AudioOutput,
  { performance, title, tempo }: HeardMusic,
  click = false,
): Promise<boolean> {
  const { sounds, end } = schedule(performance, {
    tempo,
    hands: audibleHands('both'),
    clicks: click,
  })
  const rendered = await audio.bounce(sounds, end + RING_OUT_SECONDS).catch(() => null)
  if (!rendered) return false
  const channels = Array.from({ length: rendered.numberOfChannels }, (_, at) =>
    rendered.getChannelData(at),
  )
  downloadFile(wavFile(channels, rendered.sampleRate), fileTitle(title), FILE_FORMATS.wav)
  return true
}
