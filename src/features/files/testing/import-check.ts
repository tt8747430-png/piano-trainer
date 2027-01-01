import type { LayoutWords } from '@/entities/piece'
import { readDraft, type Draft } from '@/entities/piece'
import {
  isMscx,
  isZip,
  mscxToMusicXml,
  readMusicXml,
  unzipScore,
  type PackedScore,
  type ReadNote,
} from '@/shared/lib/musicxml'
import { musicXmlOf } from '../model/music-xml-of'
import { readSongFiles, songOfSources } from '../model/read-song-files'
import { songOfMidi } from '../model/song-of-midi'
import { songOfMusicXml } from '../model/song-of-music-xml'

interface Sung {
  readonly place: string
  readonly voice: number
  readonly startTick: number
  readonly lyrics?: readonly ({ readonly text: string } | null)[]
}

const sungWords = (notes: readonly Sung[]): string[] => {
  const seen = new Map<string, string>()
  for (const n of notes) {
    const texts = (n.lyrics ?? [])
      .map((syllable) => (syllable?.text ?? '').replace(/[ \u00a0]/g, ' '))
      .join('/')
    if (texts.replaceAll('/', '') === '') continue
    seen.set(`${n.place} ${n.voice} ${n.startTick}`, `${n.startTick} ${texts}`)
  }
  return [...seen.values()].sort()
}

const voiceRank = (all: readonly ReadNote[], n: ReadNote): number => {
  const numbers = [
    ...new Set(all.filter((each) => each.staff === n.staff).map((each) => each.voice)),
  ].sort()
  return numbers.indexOf(n.voice) + 1
}

const draftLines = (draft: Draft): Sung[] => [
  ...draft.staves.flatMap((staff, place) =>
    staff.notes.map((n) => ({ ...n, place: `s${place}`, voice: n.voice ?? 1 })),
  ),
  ...draft.hands.rh.map((n) => ({ ...n, place: 'rh', voice: n.voice ?? 1 })),
  ...draft.hands.lh.map((n) => ({ ...n, place: 'lh', voice: n.voice ?? 1 })),
]

const draftNotes = (draft: Draft) => [
  ...draft.hands.rh,
  ...draft.hands.lh,
  ...draft.staves.flatMap((staff) => staff.notes),
]

const playedNotes = (draft: Draft): string[] =>
  draftNotes(draft)
    .map((n) => `${n.startTick} ${n.durationTicks} ${n.midi}`)
    .sort()

async function scoreText(bytes: Uint8Array): Promise<string> {
  const { text, style }: PackedScore = isZip(bytes)
    ? await unzipScore(bytes)
    : { text: new TextDecoder().decode(bytes) }
  return isMscx(text) ? mscxToMusicXml(text, style) : text
}

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((each, i) => each === b[i])

async function importedSong(bytes: Uint8Array, name: string) {
  const file = { name, size: bytes.length, arrayBuffer: async () => bytes.slice().buffer }
  const first = await readSongFiles([file])
  if (first.ok === 'printed') return songOfSources(first, new Set())
  return first.ok === 'midi' ? songOfMidi(first.bytes, name) : first
}

const isMidi = (bytes: Uint8Array) => new TextDecoder().decode(bytes.slice(0, 4)) === 'MThd'

export async function importedNotes(bytes: Uint8Array, name: string) {
  const read = await importedSong(bytes, name)
  if (read.ok !== true) throw new Error(`${name} does not import`)
  return draftNotes(readDraft(read.song.music))
}

function scoreLosses(score: ReturnType<typeof readMusicXml>, draft: Draft): string[] {
  const losses: string[] = []
  if (draftNotes(draft).length !== score.notes.length)
    losses.push(`keeps ${draftNotes(draft).length} of ${score.notes.length} notes`)
  const fileWords = sungWords(
    score.notes.map((n) => ({ ...n, place: `${n.staff}`, voice: voiceRank(score.notes, n) })),
  )
  if (!same(sungWords(draftLines(draft)), fileWords)) losses.push('changes the sung words')
  return losses
}

const CHECK_WORDS: LayoutWords = {
  name: (name) => (typeof name === 'string' ? name : name.en),
  kind: (instrument) => instrument,
  to: (name) => `To ${name}`,
  divisi: 'div.',
  unison: 'unis.',
}

export async function importLosses(bytes: Uint8Array, name: string): Promise<string[]> {
  const read = await importedSong(bytes, name)
  if (read.ok !== true) return [`does not import: ${JSON.stringify(read).slice(0, 200)}`]

  const losses: string[] = []
  if (Object.keys(read.leftOut).length) losses.push(`leaves out ${JSON.stringify(read.leftOut)}`)
  const draft = readDraft(read.song.music)
  if (!isMidi(bytes)) losses.push(...scoreLosses(readMusicXml(await scoreText(bytes)), draft))

  const names = {
    title: read.song.title,
    headings: [],
    staffNames: [],
    piano: 'Piano',
    words: CHECK_WORDS,
  }
  const again = songOfMusicXml(musicXmlOf(read.song.music, names), name)
  if (!again.ok) return [...losses, `its export does not import: ${again.problem}`]
  if (Object.keys(again.leftOut).length)
    losses.push(`its export leaves out ${JSON.stringify(again.leftOut)}`)
  const back = readDraft(again.song.music)
  if (!same(playedNotes(back), playedNotes(draft))) losses.push('its export changes the notes')
  if (!same(sungWords(draftLines(back)), sungWords(draftLines(draft))))
    losses.push('its export changes the sung words')
  return losses
}
