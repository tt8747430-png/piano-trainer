import { recordingBytes } from './recording-files'

const DECODE_RATE = 22_050
const PEAKS_PER_SECOND = 50

export interface RecordingWaveform {
  readonly seconds: number
  readonly peaksPerSecond: number
  readonly peaks: Float32Array
}

export async function waveformOf(bytes: ArrayBuffer): Promise<RecordingWaveform | null> {
  const context = new OfflineAudioContext(1, 1, DECODE_RATE)
  const audio = await context.decodeAudioData(bytes).catch(() => null)
  if (!audio || audio.duration === 0) return null
  const samples = audio.getChannelData(0)
  const each = audio.sampleRate / PEAKS_PER_SECOND
  const peaks = Float32Array.from({ length: Math.ceil(samples.length / each) }, (_, index) => {
    let peak = 0
    const end = Math.min(samples.length, Math.floor((index + 1) * each))
    for (let at = Math.floor(index * each); at < end; at += 1)
      peak = Math.max(peak, Math.abs(samples[at] ?? 0))
    return peak
  })
  const loudest = peaks.reduce((most, peak) => Math.max(most, peak), 0) || 1
  return {
    seconds: audio.duration,
    peaksPerSecond: PEAKS_PER_SECOND,
    peaks: peaks.map((peak) => peak / loudest),
  }
}

export async function recordingFile(src: string): Promise<Blob | null> {
  const bytes = await recordingBytes(src).catch(() => null)
  return bytes && new Blob([bytes])
}
