import { describe, expect, it, vi } from 'vitest'
import { allJourneys } from '@/entities/lesson'
import { continueStep } from './continue-step'

vi.mock('virtual:content-snapshot', async () => {
  const { default: fixture } = await import('@/shared/api/content/testing/snapshot')
  const level = (id: string, stage: string, families: readonly string[]) => ({
    kind: 'journey',
    id,
    version: 'test',
    body: {
      id,
      stage,
      title: { en: id, ru: id },
      goal: { en: id, ru: id },
      chapters: [
        {
          id: `${id}-first`,
          title: { en: id, ru: id },
          steps: families.map((family) => ({ kind: 'chords', family })),
        },
      ],
    },
  })
  return {
    default: [
      ...fixture,
      level('fluency', 'intermediate', ['sev', 'six']),
      level('musicianship', 'advanced', ['nin']),
    ],
  }
})

const trackOf = (learned: Parameters<typeof continueStep>[0]) => {
  const next = continueStep(learned)
  return next && ('course' in next ? next.course.id : next.journey.id)
}

describe('the step Learn continues with', () => {
  it('is in the first level for a new learner', () => {
    expect(allJourneys().map((each) => each.id)).toEqual(['foundations', 'fluency', 'musicianship'])
    expect(trackOf({})).toBe('foundations')
  })

  it('stays in the level of the step learned last', () => {
    expect(trackOf({ 'chords:sev': '2026-12-01T10:00:00Z' })).toBe('fluency')
  })

  it('goes on to the next level once that one is learned, then back to what was left out', () => {
    const fluency = {
      'chords:sev': '2026-12-01T10:00:00Z',
      'chords:six': '2026-12-02T10:00:00Z',
    } as const
    expect(trackOf(fluency)).toBe('musicianship')
    expect(trackOf({ ...fluency, 'chords:nin': '2026-12-03T10:00:00Z' })).toBe('foundations')
  })
})
