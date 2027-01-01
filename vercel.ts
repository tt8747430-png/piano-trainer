import { routes, type VercelConfig } from '@vercel/config/v1'

const NOT_DEPLOYED = [
  '.impeccable',
  '.claude',
  '.mcp.json',
  'scripts/hand',
  'scripts/hand-poses.mjs',
  'scripts/samples',
  'scripts/text-accidentals.py',
  'scripts/tokens.mjs',
  'supabase',
  'components.json',
  'eslint.config.js',
  'knip.ts',
  '.prettierrc.json',
  '.prettierignore',
  '.env.example',
  'CLAUDE.md',
  'PRODUCT.md',
  'skills-lock.json',
] as const

export const config: VercelConfig = {
  framework: 'vite',
  git: { deploymentEnabled: { main: true, preview: true, '**': false } },
  buildCommand: 'npm run build',
  ignoreCommand: `git diff --quiet "\${VERCEL_GIT_PREVIOUS_SHA:-HEAD^}" HEAD -- . ${NOT_DEPLOYED.map((path) => `':(exclude)${path}'`).join(' ')}`,
  rewrites: [routes.rewrite('/((?!assets/|samples/|sounds/).*)', '/index.html')],
  headers: [
    routes.header('/(.*)', [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(self), geolocation=(), midi=(self), screen-wake-lock=(self)',
      },
      {
        key: 'Content-Security-Policy',
        value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
      },
    ]),
    routes.cacheControl('/assets/(.*)', { public: true, maxAge: '365days', immutable: true }),
    routes.cacheControl('/((?!assets/).*)', { public: true, maxAge: '0s', mustRevalidate: true }),
  ],
}
