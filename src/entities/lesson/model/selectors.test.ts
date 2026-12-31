import { afterEach, describe, expect, it } from 'vitest'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import {
  allJourneys,
  bundledLessons,
  isBundledLesson,
  lessonById,
  lessonPlace,
  levelOfStep,
} from './selectors'

const bodyOf = (kind: string, id: string) =>
  SNAPSHOT_FIXTURE.find((row) => row.kind === kind && row.id === id)?.body

describe('the lessons', () => {
  afterEach(() => keepContent([]))

  it('read each lesson of the snapshot through its parser', () => {
    expect(lessonById('first-sounds')).toStrictEqual(bodyOf('lesson', 'first-sounds'))
    expect(bundledLessons().map((lesson) => lesson.id)).toStrictEqual(['first-sounds'])
    expect(isBundledLesson('first-sounds')).toBe(true)
    expect(isBundledLesson('daily-plan')).toBe(false)
  })

  it('read the journeys of the snapshot and place each lesson among all their steps', () => {
    expect(allJourneys().map((journey) => journey.id)).toStrictEqual(['foundations'])
    expect(lessonPlace('first-sounds')).toMatchObject({ n: 1, total: 2 })
  })

  it('show a kept update over the snapshot', () => {
    const updated = { ...lessonById('first-sounds'), title: { en: 'New', ru: 'Новый' } }
    keepContent([{ kind: 'lesson', id: 'first-sounds', version: 'later', body: updated }])
    expect(lessonById('first-sounds')?.title).toStrictEqual({ en: 'New', ru: 'Новый' })
  })
})

describe('levelOfStep', () => {
  it('finds the level a step belongs to', () => {
    expect(levelOfStep('chords:tri')?.id).toBe('foundations')
    expect(levelOfStep('lesson:first-sounds')?.id).toBe('foundations')
  })

  it('knows no level for a step outside every level', () => {
    expect(levelOfStep('lesson:no-such-lesson')).toBeUndefined()
  })
})
