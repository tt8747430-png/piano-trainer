import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/app/testing/render-app'

const nameOf = (element: Element) =>
  element.getAttribute('aria-label') ?? element.textContent?.trim() ?? element.tagName

describe('Tab on Practice (A36)', () => {
  it('walks the skip link, the places, then the page top to bottom, reaching every control', async () => {
    const user = userEvent.setup()
    await renderApp('/practice')
    const heading = await screen.findByRole('heading', { level: 1, name: 'Practice' })
    await waitFor(() => expect(heading).toHaveFocus())
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    const walked: Element[] = []
    for (let step = 0; step < 60; step++) {
      await user.tab()
      const at = document.activeElement
      if (!at || at === document.body || walked.includes(at)) break
      walked.push(at)
    }
    const names = walked.map(nameOf)
    expect(names[0]).toBe('Skip to content')
    const learn = names.indexOf('Learn')
    const row = (words: string) => names.findIndex((name) => name.includes(words))
    expect(learn).toBeGreaterThan(0)
    expect(row('Theory')).toBeGreaterThan(learn)
    expect(row('Theory')).toBeLessThan(row('Chords Chord types'))
    expect(row('Chords Chord types')).toBeLessThan(row('Progressions'))
    expect(row('Progressions')).toBeLessThan(row('Accompaniment'))
    expect(row('Accompaniment')).toBeLessThan(row('Exercises'))
    expect(row('Exercises')).toBeLessThan(row('Finger technique'))
    expect(row('Finger technique')).toBeLessThan(row('Jazz vocabulary'))
    expect(row('Jazz vocabulary')).toBeLessThan(row('Tools'))
    expect(row('Tools')).toBeLessThan(row('Chord player'))
    expect(row('Chord player')).toBeLessThan(row('Metronome'))
    expect(row('Metronome')).toBeLessThan(row('Circle of fifths'))
    const reachable = [...document.querySelectorAll('a[href], button:not([disabled])')].filter(
      (element) => !element.closest('[hidden], [inert], [aria-hidden="true"]'),
    )
    expect(reachable.filter((element) => !walked.includes(element)).map(nameOf)).toEqual([])
    expect(walked.filter((element) => element.getAttribute('tabindex')?.match(/^[1-9]/))).toEqual(
      [],
    )
  })
})
