import { expect, it } from 'vitest'
import ignored from '../../../.vercelignore?raw'
import buildConfig from '../../../vite.config.ts?raw'

it('sends Vercel every script the build imports', () => {
  const scripts = [...buildConfig.matchAll(/from '\.(\/scripts\/[^']+)'/g)].map(([, path]) => path)
  expect(scripts.length).toBeGreaterThan(0)
  expect(ignored.split('\n')).toEqual(expect.arrayContaining(scripts.map((path) => `!${path}`)))
})
