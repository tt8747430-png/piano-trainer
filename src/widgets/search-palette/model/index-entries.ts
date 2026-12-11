import { EXERCISES, type ExerciseId } from '@/entities/exercise'
import { allCourses } from '@/entities/course'
import { LESSONS, lessonById, lessonPlace } from '@/entities/lesson'
import type { FolderId } from '@/entities/library'
import type { OwnCourse, OwnLesson } from '@/entities/own-lessons'
import type { BookPattern, PatternRef } from '@/entities/pattern'
import { entryAuthor, entryTitles, type Entry, type PieceId } from '@/entities/piece'
import type { OwnProgression } from '@/entities/practice-library'
import { libraryByStyle, libraryLine, progressionMode } from '@/entities/progression-library'
import { localText, type Locale, type LocalText } from '@/shared/i18n'
import { foldText, matchesQuery, WORD_BREAK } from '@/shared/lib'
import {
  CHORD_QUALITIES,
  chordsOfLine,
  chordSymbol,
  isTableQuality,
  keyFromParam,
  note,
  numeralsLine,
  parseNoteName,
  parseNumerals,
  pitchClassOf,
  printedNote,
  printedSymbol,
  qualitySpellings,
  readChordSymbol,
  rootsInCapitals,
  SCALE_KINDS,
  scaleIntervals,
  spellAbove,
  spellChord,
  writtenSymbol,
  type ChordKind,
  type ChordQuality,
  type Key,
  type KeyParam,
  type ScaleKind,
  type SpelledNote,
} from '@/shared/lib/music'
import { PRACTICE_PAGE_IDS, type PracticePageId } from '@/widgets/practice-pages'
import { typedSearch } from '@/widgets/progression-explorer'

export const INDEX_KINDS = [
  'pages',
  'songs',
  'folders',
  'lessons',
  'courses',
  'chords',
  'scales',
  'progressions',
  'patterns',
  'exercises',
] as const
export type IndexKind = (typeof INDEX_KINDS)[number]

export type IndexTarget =
  | { readonly opens: 'page'; readonly page: PracticePageId }
  | { readonly opens: 'piece'; readonly entry: Entry; readonly archived: boolean }
  | { readonly opens: 'folder'; readonly folder: FolderId }
  | { readonly opens: 'lesson'; readonly lesson: string }
  | { readonly opens: 'course'; readonly course: string }
  | { readonly opens: 'course-lesson'; readonly course: string; readonly lesson: string }
  | { readonly opens: 'chord'; readonly root: SpelledNote; readonly quality: ChordKind }
  | { readonly opens: 'scale'; readonly scale: ScaleKind; readonly root?: SpelledNote }
  | { readonly opens: 'progression'; readonly id: string }
  | { readonly opens: 'pattern'; readonly ref: PatternRef }
  | { readonly opens: 'exercise'; readonly exercise: ExerciseId }
  | { readonly opens: 'typed-line'; readonly key: KeyParam; readonly p: string }

export interface IndexEntry {
  readonly id: string
  readonly kind: IndexKind
  readonly title: string
  readonly detail?: string
  readonly detailShownOnly?: true
  readonly words: readonly string[]
  readonly target: IndexTarget
}

export interface IndexNames {
  readonly page: (page: PracticePageId) => { readonly title: string; readonly about: string }
  readonly pageNames: (page: PracticePageId) => readonly string[]
  readonly quality: (quality: ChordQuality) => string
  readonly scale: (kind: ScaleKind) => string
  readonly key: (key: Key) => string
  readonly songCount: (count: number) => string
}

export interface IndexSources {
  readonly locale: Locale
  readonly names: IndexNames
  readonly pieces: readonly Entry[]
  readonly folders: readonly {
    readonly id: FolderId
    readonly name: string
    readonly count: number
  }[]
  readonly archived: ReadonlySet<PieceId>
  readonly patterns: readonly BookPattern[]
  readonly progressions: readonly OwnProgression[]
  readonly ownLessons: readonly OwnLesson[]
  readonly ownCourses: readonly OwnCourse[]
}

const C = note('C')

const named = (text: LocalText, locale: Locale) => ({
  title: localText(text, locale),
  words: [text.en, text.ru],
})

export function indexEntries({
  locale,
  names,
  pieces,
  folders,
  archived,
  patterns,
  progressions,
  ownLessons,
  ownCourses,
}: IndexSources): IndexEntry[] {
  return [
    ...PRACTICE_PAGE_IDS.map((page): IndexEntry => {
      const { title, about } = names.page(page)
      return {
        id: `pages:${page}`,
        kind: 'pages',
        title,
        detail: about,
        words: names.pageNames(page),
        target: { opens: 'page', page },
      }
    }),
    ...pieces.map((entry): IndexEntry => {
      const { primary, secondary } = entryTitles(entry, locale)
      const detail = secondary ?? entryAuthor(entry)
      return {
        id: `songs:${entry.id}`,
        kind: 'songs',
        title: primary,
        ...(detail ? { detail } : {}),
        words: [entry.title, entry.titleEn ?? '', entry.titleRu ?? ''],
        target: { opens: 'piece', entry, archived: archived.has(entry.id) },
      }
    }),
    ...folders.map((folder): IndexEntry => ({
      id: `folders:${folder.id}`,
      kind: 'folders',
      title: folder.name,
      detail: names.songCount(folder.count),
      words: [],
      target: { opens: 'folder', folder: folder.id },
    })),
    ...LESSONS.map((bundled): IndexEntry => {
      const lesson = lessonById(bundled.id) ?? bundled
      const place = lessonPlace(lesson.id)
      return {
        id: `lessons:${lesson.id}`,
        kind: 'lessons',
        ...named(lesson.title, locale),
        detail: place
          ? `${localText(place.journey.title, locale)} · ${localText(place.chapter.title, locale)}`
          : localText(lesson.summary, locale),
        target: { opens: 'lesson', lesson: lesson.id },
      }
    }),
    ...ownLessons.map((lesson): IndexEntry => ({
      id: `lessons:${lesson.id}`,
      kind: 'lessons',
      ...named(lesson.title, locale),
      detail: localText(lesson.summary, locale),
      target: { opens: 'lesson', lesson: lesson.id },
    })),
    ...ownCourses.map((course): IndexEntry => ({
      id: `courses:${course.id}`,
      kind: 'courses',
      title: course.title,
      detail: course.line,
      words: [],
      target: { opens: 'course', course: course.id },
    })),
    ...allCourses().flatMap((course): IndexEntry[] => [
      {
        id: `courses:${course.id}`,
        kind: 'courses',
        ...named(course.title, locale),
        detail: localText(course.summary, locale),
        target: { opens: 'course', course: course.id },
      },
      ...course.lessons.map((lesson): IndexEntry => ({
        id: `courses:${course.id}/${lesson.id}`,
        kind: 'courses',
        ...named(lesson.title, locale),
        detail: localText(course.title, locale),
        target: { opens: 'course-lesson', course: course.id, lesson: lesson.id },
      })),
    ]),
    ...CHORD_QUALITIES.map((quality): IndexEntry => {
      const [symbol = '', ...others] = qualitySpellings(quality).map((suffix) =>
        writtenSymbol({ root: C, suffix }),
      )
      return {
        id: `chords:${quality}`,
        kind: 'chords',
        title: names.quality(quality),
        detail: printedSymbol(symbol),
        words: others,
        target: { opens: 'chord', root: C, quality },
      }
    }),
    ...SCALE_KINDS.map((scale): IndexEntry => ({
      id: `scales:${scale}`,
      kind: 'scales',
      title: names.scale(scale),
      detail: scaleIntervals(scale)
        .map((interval) => printedNote(spellAbove(C, interval)))
        .join(' '),
      detailShownOnly: true,
      words: [],
      target: { opens: 'scale', scale },
    })),
    ...libraryByStyle()
      .flatMap((style) => style.progressions)
      .map((progression): IndexEntry => ({
        id: `progressions:${progression.id}`,
        kind: 'progressions',
        ...named(progression.name, locale),
        detail: libraryLine(progression, progressionMode(progression, false)),
        target: { opens: 'progression', id: progression.id },
      })),
    ...progressions.map((progression): IndexEntry => ({
      id: `progressions:${progression.id}`,
      kind: 'progressions',
      title: progression.name,
      detail: numeralsLine(parseNumerals(progression.line) ?? []),
      words: [],
      target: { opens: 'progression', id: progression.id },
    })),
    ...patterns.map((pattern): IndexEntry => ({
      id: `patterns:${pattern.ref}`,
      kind: 'patterns',
      ...named(pattern.name, locale),
      detail: localText(pattern.idea, locale),
      target: { opens: 'pattern', ref: pattern.ref },
    })),
    ...EXERCISES.map((exercise): IndexEntry => ({
      id: `exercises:${exercise.id}`,
      kind: 'exercises',
      ...named(exercise.name, locale),
      detail: localText(exercise.trains, locale),
      target: { opens: 'exercise', exercise: exercise.id },
    })),
  ]
}

export function typedEntry(query: string, names: IndexNames): IndexEntry | undefined {
  const typed = rootsInCapitals(query)
  const chord = readChordSymbol(typed)
  if (chord) {
    const { root, quality } = chord
    if (pitchClassOf(root) === pitchClassOf(C) && isTableQuality(quality)) return undefined
    return {
      id: 'chords:typed',
      kind: 'chords',
      title: chordSymbol({ root, quality }),
      detail: isTableQuality(quality)
        ? names.quality(quality)
        : spellChord(root, quality)
            .map((tone) => printedNote(tone.note))
            .join(' '),
      words: [],
      target: { opens: 'chord', root, quality },
    }
  }
  const scale = typedScale(query, names)
  if (scale) return scale
  const line = chordsOfLine(typed)
  const search = line ? typedSearch(typed, { tonic: C, minor: false }) : null
  if (!line || !search) return undefined
  return {
    id: 'progressions:typed',
    kind: 'progressions',
    title: line.map(chordSymbol).join(' '),
    detail: `${names.page('progressions').title} · ${names.key(keyFromParam(search.key))}`,
    words: [],
    target: { opens: 'typed-line', ...search },
  }
}

const SOLFEGE: Readonly<Record<string, string>> = {
  до: 'C',
  ре: 'D',
  ми: 'E',
  фа: 'F',
  соль: 'G',
  ля: 'A',
  си: 'B',
}

function typedTonic(query: string): { readonly tonic: string; readonly said: string } | undefined {
  const lettered = /^([a-g])([#♯b♭]{0,2})\s+(.+)$/iu.exec(query)
  if (lettered) {
    const [, letter = '', accidental = '', said = ''] = lettered
    return { tonic: letter.toUpperCase() + accidental, said }
  }
  const sung = /^(до|ре|ми|фа|соль|ля|си)(?:[-\s](диез|бемоль))?\s+(.+)$/iu.exec(query)
  if (!sung) return undefined
  const [, syllable = '', accidental, said = ''] = sung
  const letter = SOLFEGE[syllable.toLocaleLowerCase()] ?? ''
  const sign = accidental === undefined ? '' : accidental.toLocaleLowerCase() === 'диез' ? '#' : 'b'
  return { tonic: letter + sign, said }
}

function typedScale(query: string, names: IndexNames): IndexEntry | undefined {
  const typed = typedTonic(query.trim())
  if (!typed) return undefined
  const { tonic, said } = typed
  const root = parseNoteName(tonic)
  const wanted = foldText(said)
  const kind =
    wanted === foldText(names.scale('natural').split(' ').at(-1) ?? '')
      ? 'natural'
      : SCALE_KINDS.find((each) => each === wanted || foldText(names.scale(each)) === wanted)
  if (!root || !kind) return undefined
  const name = names.scale(kind)
  return {
    id: 'scales:typed',
    kind: 'scales',
    title: `${printedNote(root)} ${name.charAt(0).toLocaleLowerCase()}${name.slice(1)}`,
    detail: names.page('scales').title,
    words: [],
    target: { opens: 'scale', scale: kind, root },
  }
}

export interface IndexGroup {
  readonly kind: IndexKind
  readonly entries: readonly IndexEntry[]
}

const searchedNames = (entry: IndexEntry): readonly string[] =>
  entry.detailShownOnly ? entry.words : [entry.detail ?? '', ...entry.words]

function nearness(entry: IndexEntry, wanted: string): number {
  const title = foldText(entry.title)
  const others = searchedNames(entry)
  if (title === wanted || others.some((name) => foldText(name) === wanted)) return 0
  if (title.startsWith(wanted)) return 1
  const startsAWord = (field: string) =>
    foldText(field)
      .split(WORD_BREAK)
      .some((word) => word.startsWith(wanted))
  if (startsAWord(entry.title)) return 2
  if (others.some(startsAWord)) return 3
  return 4
}

export function searchIndex(
  entries: readonly IndexEntry[],
  query: string,
  typed?: IndexEntry,
): IndexGroup[] {
  const wanted = foldText(query.trim())
  const found = entries
    .filter((entry) => matchesQuery([entry.title, ...searchedNames(entry)], query))
    .map((entry) => ({ entry, near: wanted === '' ? 0 : nearness(entry, wanted) }))
    .toSorted((a, b) => a.near - b.near)
  return INDEX_KINDS.map((kind) => {
    const ofKind = found.filter(({ entry }) => entry.kind === kind)
    return {
      kind,
      near: typed?.kind === kind ? -1 : (ofKind[0]?.near ?? Infinity),
      entries: [...(typed?.kind === kind ? [typed] : []), ...ofKind.map(({ entry }) => entry)],
    }
  })
    .filter((group) => group.entries.length > 0)
    .toSorted((a, b) => a.near - b.near)
    .map(({ kind, entries: inKind }) => ({ kind, entries: inKind }))
}
