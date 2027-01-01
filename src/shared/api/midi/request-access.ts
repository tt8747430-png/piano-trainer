import { wasRefused } from '@/shared/lib/was-refused'

export type MidiAccess =
  | { readonly ok: true; readonly access: MIDIAccess }
  | { readonly ok: false; readonly problem: 'unsupported' | 'denied' }
  | { readonly ok: false; readonly problem: 'failed'; readonly error: unknown }

export const midiProblem = (refused: unknown): 'denied' | 'failed' =>
  wasRefused(refused) ? 'denied' : 'failed'

export const refusedStatus = (refused: Exclude<MidiAccess, { readonly ok: true }>) =>
  refused.problem === 'failed'
    ? ({ state: 'failed', error: refused.error } as const)
    : ({ state: refused.problem } as const)

export async function requestMidiAccess(options?: MIDIOptions): Promise<MidiAccess> {
  if (typeof globalThis.navigator?.requestMIDIAccess !== 'function')
    return { ok: false, problem: 'unsupported' }
  try {
    return { ok: true, access: await navigator.requestMIDIAccess(options) }
  } catch (refused) {
    return midiProblem(refused) === 'denied'
      ? { ok: false, problem: 'denied' }
      : { ok: false, problem: 'failed', error: refused }
  }
}
