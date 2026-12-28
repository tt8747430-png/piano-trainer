import { typedSearch } from '@piano/music'
import { PRACTICE_PAGE_IDS, type PracticePageId } from '@/shared/practice-pages'
import { allExercises, type ExerciseId } from '@/entities/exercise'
import type { SearchedPage, SettingEntry } from '@/features/find-settings'
import type { TrainerId } from '@/features/trainer'
import type { Course } from '@/entities/course'
import type { DocumentSection } from '@/entities/document'
import { lessonPlace } from '@/entities/lesson'
import type { CollectionId } from '@/entities/library'
import type { Lesson } from '@/entities/lesson'
import type { BookPattern } from '@/entities/pattern'
import { entryAuthor, entryTitles, type Entry, type PieceId } from '@/entities/piece'
import { progressionLine, progressionMode, type Progression } from '@/entities/progression-library'
import { localText } from '@/shared/i18n'
import {
  almostMatchesQuery,
  foldText,
  matchesQuery,
  WORD_BREAK,
  type Locale,
  type LocalText,
} from '@piano/ui/lib'
import {
  CHORD_QUALITIES,
  chordsOfLine,
  chordSymbol,
  INTERVAL_GROUPS,
  isTableQuality,
  keyFromParam,
  note,
  parseNoteName,
  parseNumerals,
  pitchClassOf,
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
  type NoteSpeller,
  type ScaleKind,
  type SpelledNote,
} from '@piano/music'
import { otherOrdinals } from './ordinals'
import {
  drillEntries,
  profileEntries,
  type DrillNames,
  type PlaceNames,
  type ProfilePlace,
} from './place-entries'

const INDEX_KINDS = [
  'pages',
  'songs',
  'playlists',
  'lessons',
  'courses',
  'chords',
  'scales',
  'intervals',
  'progressions',
  'patterns',
  'exercises',
  'drills',
  'terms',
  'profile',
  'settings',
] as const
export type IndexKind = (typeof INDEX_KINDS)[number]

export const SEARCHED_INTERVALS = [
  ...INTERVAL_GROUPS.simple,
  'd5',
  ...INTERVAL_GROUPS.compound,
] as const
export type SearchedInterval = (typeof SEARCHED_INTERVALS)[number]

export type IndexTarget =
  | { readonly opens: 'page'; readonly page: PracticePageId }
  | { readonly opens: 'piece'; readonly entry: Entry; readonly archived: boolean }
  | { readonly opens: 'playlist'; readonly playlist: CollectionId }
  | { readonly opens: 'lesson'; readonly lesson: string }
  | { readonly opens: 'course'; readonly course: string }
  | { readonly opens: 'course-lesson'; readonly course: string; readonly lesson: string }
  | { readonly opens: 'chord'; readonly root: SpelledNote; readonly quality: ChordKind }
  | { readonly opens: 'scale'; readonly scale: ScaleKind; readonly root?: SpelledNote }
  | { readonly opens: 'interval'; readonly interval: SearchedInterval }
  | { readonly opens: 'progression'; readonly id: string }
  | { readonly opens: 'pattern'; readonly pattern: string }
  | { readonly opens: 'exercise'; readonly exercise: ExerciseId }
  | { readonly opens: 'drill'; readonly drill: TrainerId }
  | { readonly opens: 'place'; readonly place: ProfilePlace }
  | { readonly opens: 'term'; readonly term: string }
  | { readonly opens: 'setting'; readonly page: SearchedPage; readonly setting?: SettingEntry }
  | { readonly opens: 'typed-line'; readonly key: KeyParam; readonly p: string }

export interface IndexEntry {
  readonly id: string
  readonly kind: IndexKind
  readonly title: string
  readonly detail?: string
  readonly detailShownOnly?: true
  readonly words: readonly string[]
  readonly target: IndexTarget
  readonly onRoot?: (root: SpelledNote) => Pick<IndexEntry, 'title' | 'detail' | 'target'>
}

export interface IndexNames extends PlaceNames, DrillNames {
  readonly page: (page: PracticePageId) => { readonly title: string; readonly about: string }
  readonly credit: (names: string) => string
  readonly pageNames: (page: PracticePageId) => readonly string[]
  readonly quality: (quality: ChordQuality) => string
  readonly scale: (kind: ScaleKind) => string
  readonly scaleOn: (root: SpelledNote, kind: ScaleKind) => string
  readonly interval: (interval: SearchedInterval) => {
    readonly title: string
    readonly short: string
    readonly names: readonly string[]
  }
  readonly settings: string
  readonly key: (key: Key) => string
  readonly spell: NoteSpeller
  readonly songCount: (count: number) => string
}

export interface IndexSources {
  readonly locale: Locale
  readonly names: IndexNames
  readonly pieces: readonly Entry[]
  readonly playlists: readonly {
    readonly id: CollectionId
    readonly name: string
    readonly count: number
  }[]
  readonly archived: ReadonlySet<PieceId>
  readonly patterns: readonly BookPattern[]
  readonly progressions: readonly Progression[]
  readonly lessons: readonly Lesson[]
  readonly courses: readonly Course[]
  readonly glossary: readonly DocumentSection[]
  readonly settings: readonly SearchedPage[]
  readonly signedIn: boolean
}

const C = note('C')

const scaleNotes = (root: SpelledNote, scale: ScaleKind, spell: NoteSpeller): string =>
  scaleIntervals(scale)
    .map((interval) => spell(spellAbove(root, interval)))
    .join(' ')

const named = (text: LocalText, locale: Locale) => ({
  title: localText(text, locale),
  words: [text.en, text.ru],
})

export const termEntries = (
  sections: readonly DocumentSection[],
  locale: Locale,
): readonly IndexEntry[] =>
  sections.map((section) => ({
    id: `terms:${section.id}`,
    kind: 'terms',
    ...named(section.heading, locale),
    ...(section.text ? { detail: localText(section.text, locale) } : {}),
    detailShownOnly: true,
    target: { opens: 'term', term: section.id },
  }))

export function indexEntries({
  locale,
  names,
  pieces,
  playlists,
  archived,
  patterns,
  progressions,
  lessons,
  courses,
  glossary,
  settings,
  signedIn,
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
      const author = entryAuthor(entry)
      const said = author === undefined ? undefined : names.credit(author)
      const detail = secondary ?? said
      return {
        id: `songs:${entry.id}`,
        kind: 'songs',
        title: primary,
        ...(detail ? { detail } : {}),
        words: [entry.title, entry.titleEn ?? '', entry.titleRu ?? '', author ?? '', said ?? ''],
        target: { opens: 'piece', entry, archived: archived.has(entry.id) },
      }
    }),
    ...playlists.map((playlist): IndexEntry => ({
      id: `playlists:${playlist.id}`,
      kind: 'playlists',
      title: playlist.name,
      detail: names.songCount(playlist.count),
      words: [],
      target: { opens: 'playlist', playlist: playlist.id },
    })),
    ...lessons.map((lesson): IndexEntry => {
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
    ...courses.flatMap((course): IndexEntry[] => [
      {
        id: `courses:${course.id}`,
        kind: 'courses',
        ...named(course.title, locale),
        detail: localText(course.summary, locale),
        target: { opens: 'course', course: course.id },
      },
      ...(course.lessonsAre === 'contained' ? course.lessons : []).map((lesson): IndexEntry => ({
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
        onRoot: (root) => ({
          title: names.quality(quality),
          detail: printedSymbol(chordSymbol({ root, quality })),
          target: { opens: 'chord', root, quality },
        }),
      }
    }),
    ...SCALE_KINDS.map((scale): IndexEntry => ({
      id: `scales:${scale}`,
      kind: 'scales',
      title: names.scale(scale),
      detail: scaleNotes(C, scale, names.spell),
      detailShownOnly: true,
      words: [],
      target: { opens: 'scale', scale },
      onRoot: (root) => ({
        title: names.scaleOn(root, scale),
        detail: scaleNotes(root, scale, names.spell),
        target: { opens: 'scale', scale, root },
      }),
    })),
    ...settings.flatMap((page): IndexEntry[] => {
      const { title, names: said } = names.setting(page.title)
      return [
        {
          id: `settings:${page.to}`,
          kind: 'settings',
          title,
          detail: names.settings,
          detailShownOnly: true,
          words: said,
          target: { opens: 'setting', page },
        },
        ...page.settings.map((setting): IndexEntry => {
          const called = names.setting(setting.label)
          return {
            id: `settings:${page.to}:${setting.label}`,
            kind: 'settings',
            title: called.title,
            detail: title,
            detailShownOnly: true,
            words: [
              ...called.names,
              ...(setting.also ?? []).flatMap((each) => names.setting(each).names),
            ],
            target: { opens: 'setting', page, setting },
          }
        }),
      ]
    }),
    ...SEARCHED_INTERVALS.map((interval): IndexEntry => {
      const { title, short, names: said } = names.interval(interval)
      return {
        id: `intervals:${interval}`,
        kind: 'intervals',
        title,
        detail: `${short} · ${names.page('intervals').title}`,
        detailShownOnly: true,
        words: [short, ...said],
        target: { opens: 'interval', interval },
      }
    }),
    ...progressions.map((progression): IndexEntry => ({
      id: `progressions:${progression.id}`,
      kind: 'progressions',
      ...named(progression.name, locale),
      detail: progressionLine(progression, progressionMode(progression, false)),
      target: { opens: 'progression', id: progression.id },
    })),
    ...patterns.map((pattern): IndexEntry => ({
      id: `patterns:${pattern.id}`,
      kind: 'patterns',
      ...named(pattern.name, locale),
      detail: localText(pattern.idea, locale),
      target: { opens: 'pattern', pattern: pattern.id },
    })),
    ...allExercises().map((exercise): IndexEntry => ({
      id: `exercises:${exercise.id}`,
      kind: 'exercises',
      ...named(exercise.name, locale),
      detail: localText(exercise.trains, locale),
      target: { opens: 'exercise', exercise: exercise.id },
    })),
    ...drillEntries(names),
    ...termEntries(glossary, locale),
    ...profileEntries(signedIn, names),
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
            .map((tone) => names.spell(tone.note))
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

interface OnRoot {
  readonly root: SpelledNote
  readonly said: string
}

function onRoot(tonic: string, said: string): OnRoot | undefined {
  const root = parseNoteName(tonic)
  return root ? { root, said } : undefined
}

function typedOnRoot(query: string): OnRoot | undefined {
  const lettered = /^([a-g])([#♯b♭]{0,2})\s+(.+)$/iu.exec(query)
  if (lettered) {
    const [, letter = '', accidental = '', said = ''] = lettered
    return onRoot(letter.toUpperCase() + accidental, said)
  }
  const sung = /^(до|ре|ми|фа|соль|ля|си)(?:[-\s](диез|бемоль))?\s+(.+)$/iu.exec(query)
  if (!sung) return undefined
  const [, syllable = '', accidental, said = ''] = sung
  const letter = SOLFEGE[syllable.toLocaleLowerCase()] ?? ''
  const sign = accidental === undefined ? '' : accidental.toLocaleLowerCase() === 'диез' ? '#' : 'b'
  return onRoot(letter + sign, said)
}

function typedScale(query: string, names: IndexNames): IndexEntry | undefined {
  const typed = typedOnRoot(query.trim())
  if (!typed) return undefined
  const { root, said } = typed
  const wanted = foldText(said)
  const kind =
    wanted === foldText(names.scale('natural').split(' ').at(-1) ?? '')
      ? 'natural'
      : SCALE_KINDS.find((each) => each === wanted || foldText(names.scale(each)) === wanted)
  if (!kind) return undefined
  return {
    id: `scales:${kind}`,
    kind: 'scales',
    title: names.scaleOn(root, kind),
    detail: names.page('scales').title,
    words: [],
    target: { opens: 'scale', scale: kind, root },
  }
}

export interface IndexGroup {
  readonly kind: IndexKind
  readonly entries: readonly IndexEntry[]
}

function searchedNames(entry: IndexEntry): readonly string[] {
  const names = entry.detailShownOnly ? entry.words : [entry.detail ?? '', ...entry.words]
  return [...names, ...[entry.title, ...names].map(otherOrdinals)]
}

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

interface Match {
  readonly entry: IndexEntry
  readonly near: number
}

const fieldsOf = (entry: IndexEntry) => [entry.title, ...searchedNames(entry)]

function matching(entries: readonly IndexEntry[], query: string, matches = matchesQuery): Match[] {
  const typed = typedOnRoot(query.trim())
  return entries
    .flatMap((entry) => {
      const placed = typed && entry.onRoot?.(typed.root)
      const asked = placed ? typed.said : query
      if (!matches(fieldsOf(entry), asked)) return []
      const wanted = foldText(asked.trim())
      return [
        {
          entry: { ...entry, ...placed },
          near: wanted === '' ? 0 : nearness(entry, wanted),
        },
      ]
    })
    .toSorted((a, b) => a.near - b.near)
}

const DEGREE = /^[#b♯♭]?[iv]+/i

function lineHolds(line: string, asked: readonly string[], fold: (text: string) => string) {
  const chords = line.split(WORD_BREAK).map(fold)
  const wanted = asked.map(fold)
  const at = chords.findIndex((_, from) =>
    wanted.every((numeral, i) => {
      const chord = chords[from + i]
      return chord === numeral || chord?.match(DEGREE)?.[0] === numeral
    }),
  )
  return at < 0 ? null : { at, more: chords.length - wanted.length }
}

function byNumerals(entries: readonly IndexEntry[], query: string): Match[] {
  const asked = query.trim().split(WORD_BREAK)
  if (asked.length < 2 || !parseNumerals(asked.join(' '))) return []
  const holding = (fold: (text: string) => string) =>
    entries
      .filter((entry) => entry.kind === 'progressions')
      .flatMap((entry) => {
        const held = lineHolds(entry.detail ?? '', asked, fold)
        return held ? [{ entry, near: held.at * 100 + held.more }] : []
      })
      .toSorted((a, b) => a.near - b.near)
  const asWritten = holding((text) => text)
  return asWritten.length > 0 ? asWritten : holding((text) => text.toLowerCase())
}

const bestMatches = (entries: readonly IndexEntry[], query: string): Match[] =>
  [byNumerals, matching, misspelt].reduce<Match[]>(
    (found, search) => (found.length > 0 ? found : search(entries, query)),
    [],
  )

const misspelt = (entries: readonly IndexEntry[], query: string): Match[] =>
  matching(entries, query, almostMatchesQuery)

export function searchIndex(
  entries: readonly IndexEntry[],
  query: string,
  typed?: IndexEntry,
): IndexGroup[] {
  const found = typed ? matching(entries, query) : bestMatches(entries, query)
  return INDEX_KINDS.map((kind) => {
    const ofKind = found.filter(({ entry }) => entry.kind === kind && entry.id !== typed?.id)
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
