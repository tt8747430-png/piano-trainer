import { expect, test, violations } from './fixtures'

const PLACES = [
  { path: '/', heading: 'Learn' },
  { path: '/songs', heading: 'Songs' },
  { path: '/songs?view=explore', heading: 'Songs' },
  { path: '/practice', heading: 'Practice' },
  { path: '/search', dialog: 'Search' },
  { path: '/settings/general', heading: 'General' },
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
    await expect(
      'dialog' in place
        ? page.getByRole('dialog', { name: place.dialog })
        : page.getByRole('heading', { level: 1, name: place.heading }),
    ).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    expect(await violations(page)).toEqual([])
    expect(errors).toEqual([])
  })
}
