export const KEYBOARD_SOUNDS = ['piano', 'electricPiano', 'organ', 'churchOrgan'] as const
export type KeyboardSound = (typeof KEYBOARD_SOUNDS)[number]
export const BASS_SOUNDS = ['bassElectric', 'bassUpright'] as const
export type BassSound = (typeof BASS_SOUNDS)[number]
export type PitchedInstrument = KeyboardSound | BassSound

export const isBassSound = (instrument: PitchedInstrument): instrument is BassSound =>
  BASS_SOUNDS.some((each) => each === instrument)

export const GM_PROGRAMS: Readonly<Record<PitchedInstrument, number>> = {
  piano: 0,
  electricPiano: 4,
  organ: 17,
  churchOrgan: 19,
  bassUpright: 32,
  bassElectric: 33,
}
