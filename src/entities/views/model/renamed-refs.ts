import { renameLesson, renameCourse } from '@/entities/course/@x/views'
import { renamePattern } from '@/entities/pattern/@x/views'
import { renameSong } from '@/entities/piece/@x/views'
import { renameProgression } from '@/entities/progression-library/@x/views'

type Rename = (id: string) => string

const SONG_PLACES = [['play'], ['edit'], ['songs'], ['practice', 'accompaniment', 'studies']]
const PLACES: readonly (readonly [readonly string[], Rename])[] = [
  ...SONG_PLACES.map((place): [string[], Rename] => [place, renameSong]),
  [['practice', 'accompaniment', 'patterns'], renamePattern],
  [['practice', 'progressions'], renameProgression],
  [['lessons'], renameLesson],
]

const startsWith = (parts: readonly string[], place: readonly string[]) =>
  place.every((part, at) => parts[at] === part)

function renamedParts(parts: readonly string[]): readonly string[] {
  if (parts[0] === 'courses' && parts.length > 1) {
    const [, course = '', lesson, ...rest] = parts
    return [
      'courses',
      renameCourse(course),
      ...(lesson === undefined ? [] : [renameLesson(lesson)]),
      ...rest,
    ]
  }
  const found = PLACES.find(([place]) => parts.length > place.length && startsWith(parts, place))
  if (!found) return parts
  const [place, rename] = found
  const id = parts[place.length] ?? ''
  return [...place, rename(id), ...parts.slice(place.length + 1)]
}

export function renamePath(path: string): string {
  if (!path.startsWith('/')) return path
  return `/${renamedParts(path.slice(1).split('/')).join('/')}`
}

export function renameStepId(key: string): string {
  if (key.startsWith('lesson:')) return `lesson:${renameLesson(key.slice('lesson:'.length))}`
  if (key.startsWith('piece:')) return `piece:${renameSong(key.slice('piece:'.length))}`
  if (!key.startsWith('course:')) return key
  const [course = '', lesson] = key.slice('course:'.length).split('/')
  return lesson === undefined ? key : `course:${renameCourse(course)}/${renameLesson(lesson)}`
}

const NEW_PATTERN = '/practice/accompaniment/patterns/new'

export function renameParam(path: string, param: string, value: string): string {
  if (param === 'pattern') return renamePattern(value)
  if (param === 'course') return renameCourse(value)
  if (param === 'of') return renameStepId(value)
  if (param === 'from' && path === NEW_PATTERN) return renamePattern(value)
  return value
}

export function renameHref(href: string): string {
  const query = href.indexOf('?')
  const path = query === -1 ? href : href.slice(0, query)
  const renamed = renamePath(path)
  if (query === -1) return renamed
  const search = new URLSearchParams(href.slice(query + 1))
  const params = [...search].map(([param, value]): [string, string] => [
    param,
    renameParam(path, param, value),
  ])
  return `${renamed}?${new URLSearchParams(params).toString()}`
}
