import { wasRefused } from '@/shared/lib/was-refused'

interface Microphone {
  readonly sampleRate: number
  read(into: Float32Array<ArrayBuffer>): void
  close(): void
}

export type MicrophoneProblem = 'denied' | 'missing' | 'failed'

type OpenedMicrophone =
  | { readonly ok: true; readonly microphone: Microphone }
  | { readonly ok: false; readonly problem: MicrophoneProblem }

interface MicrophoneOptions {
  readonly cancelEcho?: boolean
  readonly frames?: number
  readonly onLost?: () => void
}

export type OpenMicrophone = (options?: MicrophoneOptions) => Promise<OpenedMicrophone>

const MISSING: ReadonlySet<string> = new Set(['NotFoundError', 'OverconstrainedError'])

export function microphoneProblem(refused: unknown): MicrophoneProblem {
  if (wasRefused(refused)) return 'denied'
  return refused instanceof DOMException && MISSING.has(refused.name) ? 'missing' : 'failed'
}

let listening = 0
const listen = () => {
  listening += 1
  if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'
}
const stopListening = () => {
  listening -= 1
  if (listening === 0 && navigator.audioSession) navigator.audioSession.type = 'auto'
}

interface Listening {
  readonly context: AudioContext
  readonly source: MediaStreamAudioSourceNode
  readonly analyser: AnalyserNode
}

function listeningTo(stream: MediaStream): Listening | null {
  let context: AudioContext | undefined
  try {
    context = new AudioContext()
    const source = context.createMediaStreamSource(stream)
    return { context, source, analyser: context.createAnalyser() }
  } catch {
    void context?.close()
    return null
  }
}

export const openBrowserMicrophone: OpenMicrophone = async (options = {}) => {
  listen()
  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: options.cancelEcho ?? false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    })
  } catch (refused) {
    stopListening()
    return { ok: false, problem: microphoneProblem(refused) }
  }
  const opened = listeningTo(stream)
  if (!opened) {
    for (const track of stream.getTracks()) track.stop()
    stopListening()
    return { ok: false, problem: 'failed' }
  }
  const { context, source, analyser } = opened
  analyser.fftSize = options.frames ?? 8192
  source.connect(analyser)
  for (const track of stream.getTracks())
    track.addEventListener('ended', () => options.onLost?.(), { once: true })
  let closed = false
  const microphone: Microphone = {
    sampleRate: context.sampleRate,
    read: (into) => analyser.getFloatTimeDomainData(into),
    close: () => {
      if (closed) return
      closed = true
      source.disconnect()
      for (const track of stream.getTracks()) track.stop()
      void context.close()
      stopListening()
    },
  }
  return { ok: true, microphone }
}
