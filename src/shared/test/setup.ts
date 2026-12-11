import { afterEach, vi } from 'vitest'

// DOM (`*.test.tsx`, or a `*.test.ts` that says `// @vitest-environment jsdom`) gets the browser's
if (typeof document === 'undefined') {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.clearAllMocks()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })
} else {
  const { setUpDom } = await import('./setup-dom')
  setUpDom()
}
