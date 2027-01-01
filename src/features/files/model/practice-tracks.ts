import {
  type PieceStaff,
  choirPairOf,
  choirVoiceOf,
  noteStaff,
  type ChoirVoice,
  type StaffName,
} from '@/entities/piece'
import type { AudioOutput, SoundGain } from '@/shared/api/audio'
import { downloadFile, FILE_FORMATS, fileNamed, fileTitle } from '@/shared/lib'
import type { Sound } from '@/shared/lib/schedule'
import { wavFile } from '@/shared/lib/wav'
import { writeZip } from '@/shared/lib/zip'
import { NOTE_VOICES, type NoteVoice } from '@piano/music'
import { playedBy, type PerformanceNote } from '@piano/music/arrangement'
import { singleStaff, type StaffId } from '@piano/music/notation'
import { bounced, heardInOrder, type HeardMusic } from './export-audio'

const OTHERS = 0.3
const PEAK = 0.9

export type PracticePart =
  | { readonly kind: 'piano' }
  | { readonly kind: 'staff'; readonly place: number }
  | {
      readonly kind: 'voice'
      readonly place: number
      readonly voice: NoteVoice
      readonly sings?: ChoirVoice
    }

type HeardNote = Pick<PerformanceNote, 'hand' | 'plays' | 'staff' | 'voice'>

export const hasPracticeTracks = (staves: readonly Pick<PieceStaff, 'extra'>[]): boolean =>
  staves.some(({ extra }) => extra === undefined)

export function practiceParts(
  notes: readonly HeardNote[],
  staves: readonly { readonly name?: StaffName }[],
): readonly PracticePart[] {
  const voices = new Map<StaffId, Set<NoteVoice>>()
  for (const n of notes) {
    const staff = noteStaff({ ...n, hand: playedBy(n) })
    voices.set(staff, (voices.get(staff) ?? new Set()).add(n.voice ?? 1))
  }
  const sung = staves.flatMap(({ name }, place): PracticePart[] => {
    const own = NOTE_VOICES.filter((voice) => voices.get(singleStaff(place))?.has(voice))
    if (own.length === 0) return []
    if (own.length === 1 || choirVoiceOf(name)) return [{ kind: 'staff', place }]
    const pair = own.length === 2 ? choirPairOf(name) : undefined
    return own.map((voice, at) => {
      const sings = pair?.[at]
      return { kind: 'voice', place, voice, ...(sings ? { sings } : {}) }
    })
  })
  const piano = voices.has('treble') || voices.has('bass')
  return piano ? [...sung, { kind: 'piano' }] : sung
}

export function practiceGain(part: PracticePart): SoundGain {
  const isOwn = (sound: Extract<Sound, { readonly kind: 'note' }>) => {
    const sung = sound.part === 'staff' && sound.plays === undefined
    if (part.kind === 'piano') return !sung
    if (!sung || (sound.staff ?? 0) !== part.place) return false
    return part.kind === 'staff' || (sound.voice ?? 1) === part.voice
  }
  return (sound) => (sound.kind === 'note' && isOwn(sound) ? 1 : OTHERS)
}

export function monoAtFullLevel(channels: readonly Float32Array[]): Float32Array {
  const [first = new Float32Array()] = channels
  const mixed = first.map((_, frame) => channels.reduce((sum, each) => sum + (each[frame] ?? 0), 0))
  const peak = mixed.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0)
  return peak === 0 ? mixed : mixed.map((sample) => (sample / peak) * PEAK)
}

export interface PracticeMusic extends HeardMusic {
  readonly tracks: readonly { readonly part: PracticePart; readonly name: string }[]
}

export async function exportPracticeTracks(
  audio: AudioOutput,
  { performance, tempo, followedBy = [], title, tracks }: PracticeMusic,
): Promise<void> {
  const heard = heardInOrder([{ performance, tempo }, ...followedBy])
  const files: { readonly name: string; readonly data: Uint8Array<ArrayBuffer> }[] = []
  for (const [at, { part, name }] of tracks.entries()) {
    const made = await bounced(audio, { ...heard, gain: practiceGain(part) })
    files.push({
      name: fileNamed(fileTitle(`${at + 1} ${name}`), FILE_FORMATS.wav),
      data: wavFile([monoAtFullLevel(made.channels)], made.sampleRate),
    })
  }
  downloadFile(await writeZip(files), fileTitle(title), FILE_FORMATS.zip)
}
