import { joinMovements } from '@/entities/piece'
import { dotExtension, FILE_FORMATS, nameOrder, lastPart } from '@/shared/lib'
import {
  decodeXml,
  isMscx,
  isPackedScore,
  isZip,
  mscxToMusicXml,
  MxlError,
  NotAScoreError,
  readOpus,
  unpackingRoom,
  unzipMusic,
  unzipScore,
  type MusicFile,
  type NamedPart,
  type PackedScore,
  type UnpackingRoom,
} from '@/shared/lib/musicxml'
import { isMidiFile, readMidiFile, type MidiFile } from '@/shared/lib/read-midi-file'
import { LEFT_KINDS, type LeftKind } from './draft-of-score'
import { movementTitles } from './movement-titles'
import { songOfMidi } from './song-of-midi'
import {
  MOST_NOTES,
  readSafely,
  refusalOf,
  songOfMusicXml,
  titleOf,
  type ReadSong,
  type SongFileProblem,
  type SongFileResult,
} from './song-of-music-xml'

const MOST_BYTES = 20 * 1024 * 1024

export const SONG_FILE_TYPES = [
  dotExtension(FILE_FORMATS.musicXml),
  dotExtension(FILE_FORMATS.mxl),
  '.xml',
  dotExtension(FILE_FORMATS.mscz),
  dotExtension(FILE_FORMATS.mscx),
  dotExtension(FILE_FORMATS.midi),
  '.midi',
  FILE_FORMATS.musicXml.type,
  FILE_FORMATS.mxl.type,
  FILE_FORMATS.mscz.type,
  'application/octet-stream',
  FILE_FORMATS.midi.type,
  'audio/x-midi',
  dotExtension(FILE_FORMATS.zip),
  FILE_FORMATS.zip.type,
].join(',')

type ScoreSource =
  | { readonly kind: 'score'; readonly name: string; readonly text: string }
  | { readonly kind: 'midi'; readonly name: string; readonly file: MidiFile }

export interface ScoreSources {
  readonly title?: string
  readonly sources: readonly ScoreSource[]
}

type ReadFilesResult =
  | SongFileResult
  | { readonly ok: 'midi'; readonly name: string; readonly file: MidiFile }
  | ({ readonly ok: 'printed'; readonly named: readonly NamedPart[] } & ScoreSources)

export interface SongFile {
  readonly name: string
  readonly size: number
  arrayBuffer(): Promise<ArrayBuffer>
}

const looksLikeXml = (text: string) => /^\uFEFF?\s*</.test(text)
const PACKED_SCORE = /\.(mxl|mscz)$/i
const inOrder = nameOrder('en')
const byName = (a: { readonly name: string }, b: { readonly name: string }) =>
  inOrder(a.name, b.name)

function scoreSource(name: string, { text, style }: PackedScore): ScoreSource {
  if (!looksLikeXml(text)) throw new NotAScoreError(`${name} is no XML`)
  return { kind: 'score', name, text: isMscx(text) ? mscxToMusicXml(text, style) : text }
}

class UnreadFile extends Error {
  readonly file: string
  constructor(file: string, cause: unknown) {
    super(`${file} was not read`, { cause })
    this.file = file
  }
}

const namedSources = (file: MusicFile, room: UnpackingRoom): Promise<ScoreSources> =>
  sourcesOf(file, room).catch((error: unknown) => {
    throw error instanceof UnreadFile ? error : new UnreadFile(lastPart(file.name), error)
  })

async function sourcesIn(files: readonly MusicFile[], room: UnpackingRoom): Promise<ScoreSources> {
  const read = (some: readonly MusicFile[]) =>
    Promise.all(some.map((file) => namedSources(file, room)))
  for (const file of files) {
    const opus = /xml$/i.test(file.name) ? readOpus(decodeXml(file.bytes)) : null
    if (!opus) continue
    const folder = file.name.slice(0, file.name.lastIndexOf('/') + 1)
    const scores = opus.files.map((path) => {
      const score = files.find(({ name }) => name === folder + path || name === lastPart(path))
      if (!score) throw new MxlError(`${path} is named in the opus and missing`)
      return score
    })
    const named = await read(scores)
    return {
      ...(opus.title ? { title: opus.title } : {}),
      sources: named.flatMap(({ sources }) => sources),
    }
  }
  const all = await read(files.toSorted(byName))
  const [only] = all
  return all.length === 1 && only ? only : { sources: all.flatMap(({ sources }) => sources) }
}

async function sourcesOf({ name, bytes }: MusicFile, room: UnpackingRoom): Promise<ScoreSources> {
  if (isMidiFile(bytes)) {
    const file = readMidiFile(bytes, MOST_NOTES)
    return { sources: [{ kind: 'midi', name: lastPart(name), file }] }
  }
  if (!isZip(bytes)) return { sources: [scoreSource(lastPart(name), { text: decodeXml(bytes) })] }
  if (!isPackedScore(bytes) && !PACKED_SCORE.test(name))
    return sourcesIn(await unzipMusic(bytes, room), room)
  const packed = await unzipScore(bytes, room)
  return readOpus(packed.text)
    ? sourcesIn(await unzipMusic(bytes, room), room)
    : { sources: [scoreSource(lastPart(name), packed)] }
}

const songOfSource = (source: ScoreSource, concert?: ReadonlySet<number>): SongFileResult =>
  source.kind === 'midi'
    ? songOfMidi(source.file, source.name)
    : songOfMusicXml(source.text, source.name, concert)

export const songOfSources = (
  sources: ScoreSources,
  concert?: ReadonlySet<number>,
): SongFileResult => readSafely(() => songOfMovements(sources, concert))

function songOfMovements(
  { title, sources }: ScoreSources,
  concert?: ReadonlySet<number>,
): SongFileResult {
  const read: ReadSong[] = []
  for (const source of sources) {
    const result = songOfSource(source, concert)
    if (!result.ok) return sources.length > 1 ? { ...result, file: source.name } : result
    read.push(result)
  }
  const [first] = read
  if (!first) return { ok: false, problem: 'not-a-score' }
  if (read.length === 1) return { ok: true, ...first }
  const titles = movementTitles(read.map(({ song }) => song.title))
  const music = joinMovements(
    read.map(({ song }, at) => {
      const movement = titles.movements[at]
      return { music: song.music, ...(movement ? { title: movement } : {}) }
    }),
  )
  if (!music) return { ok: false, problem: 'different-players' }
  const leftOut: Partial<Record<LeftKind, number>> = {}
  for (const kind of LEFT_KINDS) {
    const count = read.reduce((sum, each) => sum + (each.leftOut[kind] ?? 0), 0)
    if (count > 0) leftOut[kind] = count
  }
  const named = read.find((each) => each.named && each.named.length > 0)?.named
  return {
    ok: true,
    song: { title: titleOf(title || titles.song || first.song.title, ''), music },
    leftOut,
    ...(named ? { named } : {}),
  }
}

export async function readSongFiles(files: readonly SongFile[]): Promise<ReadFilesResult> {
  const refused = (problem: SongFileProblem, file: string | undefined): ReadFilesResult => ({
    ok: false,
    problem,
    ...(file && files.length > 1 ? { file } : {}),
  })
  const large = files.find((file) => file.size > MOST_BYTES)
  if (large) return refused('too-large', large.name)
  const opened = await Promise.all(
    files.map(async (file) => {
      const buffer = await file.arrayBuffer().catch(() => null)
      return buffer && { name: file.name, bytes: new Uint8Array(buffer) }
    }),
  )
  const read = opened.filter((file) => file !== null)
  if (read.length < files.length) return refused('not-read', files[opened.indexOf(null)]?.name)
  let found: ScoreSources
  try {
    found = await sourcesIn(read, unpackingRoom())
  } catch (error) {
    if (!(error instanceof UnreadFile)) return refusalOf(error)
    const refusal = refusalOf(error.cause)
    return files.length > 1 ? { ...refusal, file: error.file } : refusal
  }
  const [first, ...more] = found.sources
  if (first?.kind === 'midi' && more.length === 0) {
    const song = songOfMidi(first.file, first.name)
    return song.ok ? { ok: 'midi', name: first.name, file: first.file } : song
  }
  const song = songOfSources(found)
  if (song.ok && song.named && song.named.length > 0)
    return { ok: 'printed', ...found, named: song.named }
  return song
}
