import type { StemSide } from './marks'

export const NOTE_VOICES = [1, 2, 3, 4] as const
export type NoteVoice = (typeof NOTE_VOICES)[number]
export type OtherVoice = Exclude<NoteVoice, 1>
export const OTHER_VOICES = NOTE_VOICES.filter((voice): voice is OtherVoice => voice !== 1)

export const voiceOf = (n: { readonly voice?: OtherVoice }): NoteVoice => n.voice ?? 1

export const voiceField = (voice: NoteVoice): { readonly voice?: OtherVoice } =>
  voice === 1 ? {} : { voice }

export const voiceStem = (voice: NoteVoice): StemSide => (voice % 2 === 1 ? 'up' : 'down')

const EXCHANGED: Readonly<Record<NoteVoice, NoteVoice>> = { 1: 2, 2: 1, 3: 4, 4: 3 }
export const exchangedVoice = (voice: NoteVoice): NoteVoice => EXCHANGED[voice]

const NUMBERED: ReadonlyMap<string, NoteVoice> = new Map(NOTE_VOICES.map((v) => [String(v), v]))
export const voiceNumbered = (text: string): NoteVoice | undefined => NUMBERED.get(text)
