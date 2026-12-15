export interface Microphone {
  readonly sampleRate: number
  read(into: Float32Array<ArrayBuffer>): void
  close(): void
}

export type OpenMicrophone = () => Promise<Microphone>

let listening = 0
const listen = () => {
  listening += 1
  if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'
}
const stopListening = () => {
  listening -= 1
  if (listening === 0 && navigator.audioSession) navigator.audioSession.type = 'auto'
}

export const openBrowserMicrophone: OpenMicrophone = async () => {
  listen()
  const stream = await navigator.mediaDevices
    .getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    })
    .catch((refused: unknown) => {
      stopListening()
      throw refused
    })
  const context = new AudioContext()
  const source = context.createMediaStreamSource(stream)
  const analyser = context.createAnalyser()
  analyser.fftSize = 8192
  source.connect(analyser)
  let closed = false
  return {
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
}

export function createFakeMicrophone(samples: Float32Array, sampleRate = 44_100): Microphone {
  return {
    sampleRate,
    read: (into) => into.set(samples.subarray(0, into.length)),
    close: () => {},
  }
}
