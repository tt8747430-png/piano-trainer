import { afterEach, describe, expect, it } from 'vitest'
import { keepContent } from '@/shared/api/content'
import { createMemoryStorage } from '@/shared/lib'
import { signedOut } from '@/shared/lib/account/testing/ports'
import { createContent, createRepositories, createStores } from '../composition-root'
import { parentOf } from './parents'

const stores = createStores(
  { storage: createMemoryStorage(), otherTabs: new EventTarget() },
  { languages: ['en'], finePointer: true },
)
const content = createContent()
const context = {
  ...stores,
  ...createRepositories(stores, content),
  content,
  signedIn: signedOut.current,
  openedPath: () => undefined,
}

const above = async (routeId: string, search: object, params: Record<string, string> = {}) =>
  parentOf({ routeId, params, search }, { context, signedIn: false, wide: true })

describe('Back from a lesson step', () => {
  afterEach(() => keepContent([]))

  it('leads from its chords to its level', async () => {
    expect(await above('/shell/practice/chords', { step: 'chords:tri' })).toMatchObject({
      to: '/levels/$levelId',
      params: { levelId: 'foundations' },
    })
  })

  it('leads from its scale to its level', async () => {
    keepContent([
      {
        kind: 'journey',
        id: 'foundations',
        version: 'later',
        body: {
          id: 'foundations',
          stage: 'beginner',
          title: { en: 'Scales', ru: 'Гаммы' },
          goal: { en: 'Play scales.', ru: 'Играть гаммы.' },
          chapters: [
            {
              id: 'first',
              title: { en: 'First', ru: 'Первые' },
              steps: [{ kind: 'scale', scale: 'major' }],
            },
          ],
        },
      },
    ])
    expect(
      await above('/shell/practice/scales', { kind: 'major', step: 'scale:major' }),
    ).toMatchObject({ to: '/levels/$levelId', params: { levelId: 'foundations' } })
  })

  it('leads to Practice where no step is open', async () => {
    expect(await above('/shell/practice/chords', {})).toMatchObject({ to: '/practice' })
    expect(await above('/shell/practice/scales', {})).toMatchObject({ to: '/practice' })
  })

  it('leads from its check to its chords', async () => {
    expect(await above('/shell/check', { of: 'chords:tri' })).toMatchObject({
      to: '/practice/chords',
      search: { step: 'chords:tri' },
    })
  })
})

describe('Back from the lesson editor', () => {
  it('keeps the course the lesson was opened from', async () => {
    const lessonId = context.lessons.items()[0]?.id ?? ''
    expect(
      await above('/shell/lessons/$lessonId/edit', { course: 'course-1' }, { lessonId }),
    ).toMatchObject({ to: '/lessons/$lessonId', search: { course: 'course-1' } })
  })

  it.each([
    ['/shell/lessons/$lessonId/edit', '/'],
    ['/shell/courses/$courseId/edit', '/courses'],
    ['/shell/courses/$courseId/$lessonId/edit', '/courses/$courseId/edit'],
  ])('skips the page that is not published yet: %s', async (routeId, to) => {
    const params = { lessonId: 'not-yet', courseId: 'not-yet' }
    expect(await above(routeId, {}, params)).toMatchObject({ to })
  })
})
