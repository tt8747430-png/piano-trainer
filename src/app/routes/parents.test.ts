import { describe, expect, it } from 'vitest'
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

const above = async (routeId: string, search: object) =>
  parentOf({ routeId, params: {}, search }, { context, signedIn: false, wide: true })

describe('Back from a lesson step', () => {
  it('leads from its chords to its level', async () => {
    expect(await above('/shell/practice/chords', { step: 'chords:tri' })).toMatchObject({
      to: '/levels/$levelId',
      params: { levelId: 'foundations' },
    })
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
    expect(await above('/shell/lessons/$lessonId/edit', { course: 'course-1' })).toMatchObject({
      to: '/lessons/$lessonId',
      search: { course: 'course-1' },
    })
  })
})
