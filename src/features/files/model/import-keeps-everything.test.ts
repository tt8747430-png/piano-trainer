import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readDraft, type Draft } from '@/features/edit-score'
import {
  isMscx,
  isZip,
  mscxToMusicXml,
  readMusicXml,
  unzipScore,
  type ReadNote,
} from '@/shared/lib/musicxml'
import { musicXmlOf } from './music-xml-of'
import { readSongFile, readXmlSong } from './read-song-file'
import { songOfMusicXml } from './song-of-music-xml'

const CHOIR = 'piano-data/scores/hymns/choir/musescore'
const SCORE = /\.(mscz|mscx|mxl|musicxml)$/i

function scoresIn(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name)
    if (statSync(path).isDirectory()) return scoresIn(path)
    return SCORE.test(name) ? [path] : []
  })
}

async function scoreText(bytes: Uint8Array): Promise<string> {
  const text = isZip(bytes) ? await unzipScore(bytes) : new TextDecoder().decode(bytes)
  return isMscx(text) ? mscxToMusicXml(text) : text
}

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

const playedNotes = (draft: Draft): string[] =>
  [...draft.hands.rh, ...draft.hands.lh, ...draft.staves.flatMap((staff) => staff.notes)]
    .map((n) => `${n.startTick} ${n.durationTicks} ${n.midi}`)
    .sort()

async function imported(path: string) {
  const bytes = new Uint8Array(readFileSync(path))
  const file = {
    name: path,
    size: bytes.length,
    arrayBuffer: async () => bytes.slice().buffer,
  }
  const read = await readSongFile(file)
  if (read.ok === 'printed') return readXmlSong(read.source, path, new Set())
  return read
}

describe('an import keeps everything', () => {
  const scores = scoresIn(CHOIR)

  it('finds the choir scores', () => {
    expect(scores.length).toBeGreaterThan(100)
  })

  it.each(scores)('%s keeps every note, voice and word', async (path) => {
    const read = await imported(path)
    if (read.ok !== true)
      throw new Error(`${path} did not import: ${JSON.stringify(read).slice(0, 200)}`)
    expect(read.leftOut).toEqual({})
    const score = readMusicXml(await scoreText(new Uint8Array(readFileSync(path))))
    const draft = readDraft(read.song.music)
    const notes = [
      ...draft.hands.rh,
      ...draft.hands.lh,
      ...draft.staves.flatMap((staff) => staff.notes),
    ]
    expect(notes.length).toBe(score.notes.length)
    expect(sungWords(draftLines(draft))).toEqual(
      sungWords(
        score.notes.map((n) => ({ ...n, place: `${n.staff}`, voice: voiceRank(score.notes, n) })),
      ),
    )
  })

  it.each(scores)('%s comes back whole from its MusicXML export', async (path) => {
    const read = await imported(path)
    if (read.ok !== true) throw new Error(`${path} did not import`)
    const names = { title: read.song.title, headings: [], staffNames: [], piano: 'Piano' }
    const again = songOfMusicXml(musicXmlOf(read.song.music, names), path)
    expect(again.leftOut).toEqual({})
    const first = readDraft(read.song.music)
    const second = readDraft(again.song.music)
    expect(playedNotes(second)).toEqual(playedNotes(first))
    expect(sungWords(draftLines(second))).toEqual(sungWords(draftLines(first)))
  })
})
