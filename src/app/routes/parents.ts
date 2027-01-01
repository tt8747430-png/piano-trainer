import type { RegisteredRouter, RouteIds } from '@tanstack/react-router'
import { exerciseOf, isExerciseId, shelfOf } from '@/entities/exercise'
import { stepLink, stepOf } from '@/entities/step'
import { isRecord, up, type Up } from '@/shared/lib'
import type { RouterContext } from './layout-routes'
import { keyFromParam, keyScale, noteParam } from '@piano/music'
import { readChordsSearch, readProgressionsSearch, readScalesSearch } from './explorer-search'
import { readJamSearch } from './player-search'

export interface UpFrom {
  readonly params: Readonly<Record<string, string>>
  readonly search: Readonly<Record<string, unknown>>
  readonly context: RouterContext
  readonly signedIn: boolean
  readonly wide: boolean
}

type Parent = (from: UpFrom) => Up | null | Promise<Up | null>

type ScreenRouteId = Exclude<
  RouteIds<RegisteredRouter['routeTree']>,
  '__root__' | '/shell' | '/full-screen'
>

const songs = () => import('./songs-screens')
const place: Parent = () => null
const param = (from: UpFrom, name: string) => from.params[name] ?? ''
const text = (value: unknown) => (typeof value === 'string' ? value : undefined)

async function pieceHome(from: UpFrom): Promise<Up> {
  const pieceId = param(from, 'pieceId')
  const { entryIn } = await songs()
  return entryIn(from.context.songs, from.context.pieces.getState(), pieceId)?.kind === 'study'
    ? up({ to: '/practice/accompaniment/studies/$pieceId', params: { pieceId } })
    : up({ to: '/songs/$pieceId', params: { pieceId } })
}

const accountUp: Parent = ({ signedIn }) =>
  signedIn ? up({ to: '/settings/account' }) : up({ to: '/profile' })

const toPractice: Parent = () => up({ to: '/practice' })
const toStepLevel: Parent = async (from) => {
  const { step } = readChordsSearch({ step: from.search.step })
  const { levelOfStep } = await import('./learn-screens')
  const levelId = step ? levelOfStep(step)?.id : undefined
  return levelId ? up({ to: '/levels/$levelId', params: { levelId } }) : toPractice(from)
}
const toSettings: Parent = () => up({ to: '/settings' })
const settingsPage: Parent = ({ wide }) => (wide ? null : up({ to: '/settings' }))
const toAbout: Parent = () => up({ to: '/settings/about' })
const toSongs: Parent = () => up({ to: '/songs' })
const toLearn: Parent = () => up({ to: '/' })
const toLesson: Parent = (from) => {
  const course = text(from.search.course)
  if (!from.context.lessons.item(param(from, 'lessonId')))
    return course
      ? up({ to: '/courses/$courseId/edit', params: { courseId: course } })
      : up({ to: '/' })
  return up({
    to: '/lessons/$lessonId',
    params: { lessonId: param(from, 'lessonId') },
    search: course ? { course } : {},
  })
}
const toCourse: Parent = (from) => {
  const courseId = param(from, 'courseId')
  return from.context.courses.item(courseId)
    ? up({ to: '/courses/$courseId', params: { courseId } })
    : up({ to: '/courses' })
}
const toCourseLesson: Parent = async (from) => {
  const courseId = param(from, 'courseId')
  const lessonId = param(from, 'lessonId')
  const { courseLesson } = await import('./learn-screens')
  return courseLesson(courseId, lessonId)
    ? up({ to: '/courses/$courseId/$lessonId', params: { courseId, lessonId } })
    : up({ to: '/courses/$courseId/edit', params: { courseId } })
}
const toPattern: Parent = (from) =>
  up({
    to: '/practice/accompaniment/patterns/$patternId',
    params: { patternId: param(from, 'patternId') },
  })
const toAccompaniment: Parent = () => up({ to: '/practice/accompaniment' })
const toPatternPlace: Parent = async (from) => {
  const { patternPlace } = await import('./accompaniment-screens')
  const place = patternPlace(
    from.context.patterns,
    from.context.personalPatterns,
    param(from, 'patternId'),
  )
  return up({ to: '/practice/accompaniment', search: { place } })
}
const toStudy: Parent = (from) =>
  up({
    to: '/practice/accompaniment/studies/$pieceId',
    params: { pieceId: param(from, 'pieceId') },
  })

const PARENTS: Readonly<Record<ScreenRouteId, Parent>> = {
  '/shell/': place,
  '/shell/songs': place,
  '/shell/practice': place,
  '/shell/profile': place,
  '/shell/search': place,
  '/shell/settings': ({ wide }) => (wide ? null : up({ to: '/profile' })),

  '/shell/profile/streak': () => up({ to: '/profile' }),
  '/shell/profile/badges/$badgeId': () => up({ to: '/profile/achievements' }),
  '/shell/profile/achievements': () => up({ to: '/profile' }),
  '/shell/profile/achievements/$achievementId': () => up({ to: '/profile/achievements' }),
  '/shell/profile/notifications': () => up({ to: '/profile' }),
  '/shell/profile/history': () => up({ to: '/profile' }),
  '/shell/profile/history/$runId': () => up({ to: '/profile/history' }),
  '/shell/settings/account/profile': () => up({ to: '/settings/account' }),
  '/shell/settings/account/password': () => up({ to: '/settings/account' }),
  '/shell/settings/account/email': () => up({ to: '/settings/account' }),
  '/shell/settings/privacy': settingsPage,
  '/shell/settings/general': settingsPage,
  '/shell/settings/appearance': settingsPage,
  '/shell/settings/select-toolbar': settingsPage,
  '/shell/settings/swipe-actions': settingsPage,
  '/shell/settings/feedback': settingsPage,
  '/shell/settings/storage': settingsPage,
  '/shell/settings/account': settingsPage,
  '/shell/settings/how-to-use': settingsPage,
  '/shell/settings/about': settingsPage,
  '/shell/settings/connect-piano': settingsPage,
  '/shell/settings/connect-piano/bluetooth': () => up({ to: '/settings/connect-piano' }),
  '/full-screen/docs/design-system': () => up({ to: '/admin' }),
  '/full-screen/docs/design-system/$page': () => up({ to: '/admin' }),
  '/shell/admin': toSettings,
  '/shell/admin/$section': ({ wide }) => (wide ? null : up({ to: '/admin' })),
  '/shell/admin/groups/$group': () => up({ to: '/admin/$section', params: { section: 'groups' } }),
  '/shell/admin/texts/$kind/$textId': () =>
    up({ to: '/admin/$section', params: { section: 'texts' } }),
  '/shell/legal/privacy': toAbout,
  '/shell/legal/terms': toAbout,
  '/full-screen/account/sign-in': accountUp,
  '/full-screen/account/create': accountUp,
  '/full-screen/account/forgot': accountUp,
  '/full-screen/account/new-password': accountUp,
  '/full-screen/auth/callback': accountUp,

  '/shell/songs/$pieceId': async (from) => {
    const { playlistOf } = await songs()
    const { library } = from.context
    const playlistId = playlistOf(from.context.songs, library.getState(), param(from, 'pieceId'))
    return playlistId
      ? up({ to: '/songs/playlists/$playlistId', params: { playlistId } })
      : up({ to: '/songs' })
  },
  '/shell/songs/groups': toSongs,
  '/shell/songs/groups/join': () => up({ to: '/songs/groups' }),
  '/shell/songs/groups/$groupId': () => up({ to: '/songs/groups' }),
  '/shell/songs/shared-playlists/$sharedId': toSongs,
  '/shell/songs/$pieceId/sections/$section': (from) =>
    up({ to: '/songs/$pieceId', params: { pieceId: param(from, 'pieceId') } }),
  '/shell/songs/playlists/$playlistId': async (from) => {
    const { playlistAbove } = await songs()
    const { library } = from.context
    const playlistId = playlistAbove(
      from.context.songs,
      library.getState(),
      param(from, 'playlistId'),
    )
    return playlistId
      ? up({ to: '/songs/playlists/$playlistId', params: { playlistId } })
      : up({ to: '/songs' })
  },
  '/shell/songs/playlists/$playlistId/archived': (from) =>
    up({ to: '/songs/playlists/$playlistId', params: { playlistId: param(from, 'playlistId') } }),
  '/shell/songs/all': toSongs,
  '/shell/songs/archive': toSongs,
  '/shell/songs/trash': toSongs,
  '/shell/songs/shared': toSongs,
  '/shell/songs/public/$itemId': () => up({ to: '/songs', search: { view: 'explore' } }),

  '/full-screen/play/$pieceId': pieceHome,
  '/full-screen/edit/$pieceId': pieceHome,
  '/shell/edit/$pieceId/takes/$takeId': (from) =>
    up({
      to: '/edit/$pieceId',
      params: { pieceId: param(from, 'pieceId') },
      search: { takes: true },
    }),
  '/shell/play/walk': ({ search }) =>
    up({
      to: '/practice/scales',
      search: readScalesSearch({ root: search.root, kind: search.kind, show: 'chords' }),
    }),
  '/shell/play/chromatic': toPractice,
  '/shell/practice/sight-reading': toPractice,
  '/shell/practice/melodies-by-ear': toPractice,
  '/shell/play/jam': ({ search }) => {
    const key = keyFromParam(readJamSearch(search).key)
    return up({
      to: '/practice/scales',
      search: readScalesSearch({
        root: noteParam(key.tonic),
        kind: keyScale(key),
      }),
    })
  },
  '/shell/play/progression': async ({ search }) => {
    const line = readProgressionsSearch({ p: search.p, key: search.key })
    const { catalogLineId } = await import('./progression-place')
    const progressionId = catalogLineId(line.p, line.key)
    return progressionId
      ? up({
          to: '/practice/progressions/$progressionId',
          params: { progressionId },
          search: { key: line.key },
        })
      : up({ to: '/practice/progressions/line', search: line })
  },
  '/shell/play/exercise/$exerciseId': (from) =>
    up({
      to: '/practice/exercises/$exerciseId',
      params: { exerciseId: param(from, 'exerciseId') },
    }),
  '/shell/check': (from) => {
    const step = stepOf(from.search.of)
    return step?.kind === 'chords' || step?.kind === 'scale' ? stepLink(step) : toLearn(from)
  },

  '/shell/levels/$levelId': toLearn,
  '/shell/courses': toLearn,
  '/shell/glossary': toLearn,
  '/shell/lessons/$lessonId': async (from) => {
    const { lessonPlace } = await import('./learn-screens')
    const course = text(from.search.course)
    if (course) return up({ to: '/courses/$courseId', params: { courseId: course } })
    const levelId = lessonPlace(param(from, 'lessonId'))?.journey.id
    return levelId ? up({ to: '/levels/$levelId', params: { levelId } }) : up({ to: '/' })
  },
  '/shell/lessons/$lessonId/edit': toLesson,
  '/full-screen/lessons/$lessonId/example': ({ params, search }) => {
    const course = text(search.course)
    const lessonId = params.lessonId ?? ''
    return course
      ? up({ to: '/courses/$courseId/$lessonId/edit', params: { courseId: course, lessonId } })
      : up({ to: '/lessons/$lessonId/edit', params: { lessonId } })
  },
  '/shell/courses/$courseId': () => up({ to: '/courses' }),
  '/shell/courses/$courseId/edit': toCourse,
  '/shell/courses/$courseId/$lessonId': toCourse,
  '/shell/courses/$courseId/$lessonId/edit': toCourseLesson,

  '/shell/practice/chords': toStepLevel,
  '/shell/practice/chords/voicings': () => up({ to: '/practice/chords' }),
  '/shell/practice/chords/voicings/$voicingId': () => up({ to: '/practice/chords/voicings' }),
  '/shell/practice/scales': toStepLevel,
  '/shell/practice/intervals': toPractice,
  '/shell/practice/progressions': toPractice,
  '/shell/practice/progressions/line': () => up({ to: '/practice/progressions' }),
  '/shell/practice/progressions/$progressionId': async (from) => {
    const { progressionPlace } = await import('./progression-place')
    const place = progressionPlace(from.context.progressions, param(from, 'progressionId'))
    return up({ to: '/practice/progressions', search: { place } })
  },
  '/shell/practice/progressions/$progressionId/edit': async (from) => {
    const { progressionPlace } = await import('./progression-place')
    const progressionId = param(from, 'progressionId')
    return progressionPlace(from.context.progressions, progressionId) === 'all'
      ? up({ to: '/practice/progressions' })
      : up({ to: '/practice/progressions/$progressionId', params: { progressionId } })
  },
  '/shell/practice/chord-finder': toPractice,
  '/shell/practice/metronome': toPractice,
  '/shell/practice/circle-of-fifths': toPractice,
  '/shell/practice/tuner': toPractice,
  '/full-screen/practice/chord-player': toPractice,
  '/shell/practice/trainer/$trainerId': toPractice,
  '/shell/practice/exercises': toPractice,
  '/shell/practice/exercises/$exerciseId': (from) => {
    const id = param(from, 'exerciseId')
    const shelf = isExerciseId(id) ? shelfOf(exerciseOf(id).group) : undefined
    return shelf ? up({ to: '/practice/exercises', search: { book: shelf } }) : toPractice(from)
  },
  '/shell/practice/accompaniment': toPractice,
  '/shell/practice/accompaniment/patterns/new': toAccompaniment,
  '/shell/practice/accompaniment/patterns/$patternId': toPatternPlace,
  '/shell/practice/accompaniment/patterns/$patternId/edit': toPattern,
  '/shell/practice/accompaniment/studies/$pieceId': async (from) => {
    const { studyPlace } = await import('./accompaniment-screens')
    const book = studyPlace(param(from, 'pieceId'))
    return book === 'all'
      ? up({ to: '/practice/accompaniment' })
      : up({ to: '/courses/$courseId', params: { courseId: book } })
  },
  '/shell/practice/accompaniment/studies/$pieceId/sections/$section': toStudy,
}

interface UpMatch {
  readonly routeId: string
  readonly params: Readonly<Record<string, string>>
  readonly search: object
}

const isScreen = (id: string): id is ScreenRouteId => id in PARENTS

export function parentOf(
  match: UpMatch,
  learner: Omit<UpFrom, 'params' | 'search'>,
): Up | null | Promise<Up | null> {
  if (!isScreen(match.routeId)) return up({ to: '/' })
  const search = isRecord(match.search) ? match.search : {}
  return PARENTS[match.routeId]({ ...learner, params: match.params, search })
}
