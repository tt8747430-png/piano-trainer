declare module 'signalsmith-stretch' {
  export interface StretchChange {
    readonly output?: number
    readonly active?: boolean
    readonly input?: number
    readonly rate?: number
    readonly semitones?: number
  }

  export interface StretchNode extends AudioNode {
    schedule(change: StretchChange): Promise<void>
    addBuffers(channels: readonly Float32Array[]): Promise<number>
    dropBuffers(): Promise<unknown>
    configure(options: {
      readonly blockMs: null
      readonly preset: 'default' | 'cheaper'
    }): Promise<void>
  }

  export default function SignalsmithStretch(
    context: BaseAudioContext,
    options?: AudioWorkletNodeOptions,
  ): Promise<StretchNode>
}
