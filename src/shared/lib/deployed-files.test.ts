import { expect, it } from 'vitest'
import ignored from '../../../.vercelignore?raw'
import { config } from '../../../vercel'
import buildConfig from '../../../vite.config.ts?raw'

const notSent = ignored.split('\n').filter((line) => line !== '')

it('deploys a change to any file it sends to Vercel, and to no other', () => {
  const skipped = [...(config.ignoreCommand ?? '').matchAll(/':\(exclude\)([^']+)'/g)]
  expect(skipped.map(([, path]) => `/${path}`)).toEqual(notSent)
})

it('sends Vercel every script the build imports', () => {
  const scripts = [...buildConfig.matchAll(/from '\.(\/scripts\/[^']+)'/g)].map(
    ([, path]) => path ?? '',
  )
  expect(scripts.length).toBeGreaterThan(0)
  expect(
    scripts.filter((path) => notSent.some((each) => path === each || path.startsWith(`${each}/`))),
  ).toEqual([])
})

it.each(['/samples/piano/p/Gone.m4a', '/sounds/gone.wav', '/assets/gone.js'])(
  'never answers a missing %s with the app',
  (path) => {
    const sources = (config.rewrites ?? []).flatMap((each) =>
      'source' in each ? [each.source] : [],
    )
    expect(sources.filter((source) => new RegExp(`^${source}$`).test(path))).toEqual([])
    expect(sources.some((source) => new RegExp(`^${source}$`).test('/songs/all'))).toBe(true)
  },
)
