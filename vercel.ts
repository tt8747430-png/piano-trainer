import { routes, type VercelConfig } from '@vercel/config/v1'

export const NOT_DEPLOYED = [
  'piano-data',
  'design',
  '.impeccable',
  'DESIGN.md',
  'PRODUCT.md',
  '.claude',
  'prompts',
  '.mcp.json',
  'CLAUDE.md',
  'docs',
  'scripts',
  'supabase',
  '.github',
  'README.md',
  'renovate.json',
  'components.json',
  'eslint.config.js',
  '.prettierrc.json',
  '.prettierignore',
  '.env.example',
] as const

export const config: VercelConfig = {
  framework: 'vite',
  buildCommand: 'npm run build',
  ignoreCommand: `git diff --quiet "\${VERCEL_GIT_PREVIOUS_SHA:-HEAD^}" HEAD -- . ${NOT_DEPLOYED.map((path) => `':(exclude)${path}'`).join(' ')}`,
  rewrites: [routes.rewrite('/((?!assets/).*)', '/index.html')],
  headers: [
    routes.header('/(.*)', [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), midi=(self), screen-wake-lock=(self)',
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
