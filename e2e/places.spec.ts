import { expect, test, violations } from './fixtures'

const PLACES = [
  { path: '/', heading: 'Learn' },
  { path: '/songs', heading: 'Songs' },
  { path: '/songs?view=explore', heading: 'Explore' },
  { path: '/practice', heading: 'Practice' },
  { path: '/practice/chords', heading: 'Chords' },
  { path: '/practice/scales', heading: 'Scales and keys' },
  { path: '/practice/intervals', heading: 'Intervals' },
  { path: '/practice/chord-finder', heading: 'Chord finder' },
  { path: '/profile/streak', heading: 'Streak' },
  { path: '/search', dialog: 'Search' },
  { path: '/settings/general', heading: 'General', laptopDialog: 'Settings' },
  { path: '/profile', heading: 'Profile' },
  { path: '/legal/privacy', heading: 'Privacy' },
  { path: '/account/sign-in', heading: 'Sign in' },
] as const

for (const place of PLACES) {
  const { path } = place
  test(`${path} opens, with nothing serious for a screen reader or a keyboard`, async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(path)
    const laptop = test.info().project.name === 'laptop'
    await expect(
      'dialog' in place
        ? page.getByRole('dialog', { name: place.dialog })
        : 'laptopDialog' in place && laptop
          ? page.getByRole('dialog', { name: place.laptopDialog })
          : page.getByRole('heading', { level: 1, name: place.heading }),
    ).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    expect(await violations(page)).toEqual([])
    expect(errors).toEqual([])
  })
}
