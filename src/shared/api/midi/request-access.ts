export type MidiAccess =
  | { readonly ok: true; readonly access: MIDIAccess }
  | { readonly ok: false; readonly problem: 'unsupported' | 'denied' }
  | { readonly ok: false; readonly problem: 'failed'; readonly error: unknown }

const DENIED: ReadonlySet<string> = new Set(['NotAllowedError', 'SecurityError'])

export const midiProblem = (refused: unknown): 'denied' | 'failed' =>
  refused instanceof DOMException && DENIED.has(refused.name) ? 'denied' : 'failed'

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
