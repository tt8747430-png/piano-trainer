import type { StretchNode } from 'signalsmith-stretch'
import { hasFinePointer } from '@/shared/lib/pointers'
import { recordingBytes } from './recording-files'
import type { RecordingVoice } from './recording-player'

interface Fetched {
  readonly src: string
  readonly bytes: Promise<ArrayBuffer | null>
}

let prefetched: Fetched | null = null

const read = (src: string) => recordingBytes(src).catch(() => null)

export function prefetchRecording(src: string): void {
  if (prefetched?.src !== src) prefetched = { src, bytes: read(src) }
}

async function bytesOf(src: string): Promise<ArrayBuffer | null> {
  const ahead = prefetched?.src === src ? prefetched.bytes : null
  if (ahead) prefetched = null
  return (await ahead) ?? read(src)
}

const resting = new WeakMap<AudioContext, StretchNode[]>()

const restingIn = (context: AudioContext): StretchNode[] => {
  const nodes = resting.get(context) ?? []
  resting.set(context, nodes)
  return nodes
}

async function makeNode(context: AudioContext): Promise<StretchNode> {
  const { default: SignalsmithStretch } = await import('signalsmith-stretch')
  const node = await SignalsmithStretch(context, {
    numberOfInputs: 1,
    numberOfOutputs: 1,
    outputChannelCount: [2],
  })
  if (!hasFinePointer()) await node.configure({ blockMs: null, preset: 'cheaper' })
  return node
}

export async function stretchVoice(
  context: AudioContext,
  src: string,
  destination: AudioNode,
): Promise<RecordingVoice | null> {
  const bytes = await bytesOf(src)
  const file = bytes && (await context.decodeAudioData(bytes).catch(() => null))
  if (!file) return null
  const node = restingIn(context).pop() ?? (await makeNode(context).catch(() => null))
  if (!node) return null
  await node.addBuffers(
    Array.from({ length: file.numberOfChannels }, (_, channel) => file.getChannelData(channel)),
  )
  const gain = context.createGain()
  node.connect(gain).connect(destination)
  return {
    play: ({ output, input, rate, semitones }) =>
      void node.schedule({ output, input, rate, semitones, active: true }),
    pause: (output) => void node.schedule({ output, active: false }),
    volume: (level) => {
      gain.gain.value = level
    },
    close: () => {
      void node.schedule({ output: context.currentTime, active: false })
      void node.dropBuffers()
      node.disconnect()
      gain.disconnect()
      restingIn(context).push(node)
    },
  }
}
