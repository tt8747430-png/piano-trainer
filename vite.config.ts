import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { VitePWA, type VitePWAOptions } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'
import { PRECACHE_ENGRAVER_LIMIT } from './src/shared/config/precache.ts'
import { THEME_COLORS } from './src/shared/config/theme-colors.ts'

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

function themeColorMeta(): Plugin {
  return {
    name: 'theme-color-meta',
    transformIndexHtml: () => [
      ...(['light', 'dark'] as const).map((scheme) => ({
        tag: 'meta',
        attrs: {
          name: 'theme-color',
          media: `(prefers-color-scheme: ${scheme})`,
          content: THEME_COLORS[scheme],
        },
        injectTo: 'head-prepend' as const,
      })),
      {
        tag: 'style',
        attrs: { id: 'page-boot' },
        children: `html{background:${THEME_COLORS.light}}html[data-theme=dark]{background:${THEME_COLORS.dark};color-scheme:dark}`,
        injectTo: 'head' as const,
      },
    ],
  }
}

const FIRST_PAINT_FONTS = [/instrument-sans-latin-wght-normal-[\w-]+\.woff2$/]

function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (_html, { bundle }) =>
        Object.keys(bundle ?? {})
          .filter((file) => FIRST_PAINT_FONTS.some((font) => font.test(file)))
          .map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              href: `/${file}`,
              as: 'font',
              type: 'font/woff2',
              crossorigin: '',
            },
            injectTo: 'head-prepend',
          })),
    },
  }
}

const BACKEND_ENV = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'] as const

function requireBackendEnv(): Plugin {
  return {
    name: 'require-backend-env',
    configResolved({ env, mode }) {
      if (mode === 'test') return
      const missing = BACKEND_ENV.filter((name) => !env[name])
      if (missing.length > 0)
        throw new Error(
          `${missing.join(' and ')} not set: copy .env.example to .env.local, or set them in Vercel's environment variables.`,
        )
    },
  }
}

export const workbox = {
  globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,m4a,wav,glb}'],
  maximumFileSizeToCacheInBytes: PRECACHE_ENGRAVER_LIMIT,
  globIgnores: ['**/apple-splash-*.png', 'samples/piano/**'],
  runtimeCaching: [
    {
      urlPattern: /\/samples\/[^/]+\/manifest\.json$/,
      handler: 'StaleWhileRevalidate',
      options: { cacheName: 'samples-manifests' },
    },
    {
      urlPattern: /\/samples\/piano\//,
      handler: 'CacheFirst',
      options: {
        cacheName: 'samples-piano',
        cacheableResponse: { statuses: [200] },
        rangeRequests: true,
      },
    },
  ],
  navigateFallback: '/index.html',
  cleanupOutdatedCaches: true,
} satisfies VitePWAOptions['workbox']

export default defineConfig({
  define: {
    __APP_BUILD__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev'),
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
  },
  plugins: [
    requireBackendEnv(),
    react(),
    tailwindcss(),
    themeColorMeta(),
    preloadFonts(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      includeManifestIcons: false,
      manifest: {
        id: '/',
        name: 'Piano Trainer',
        short_name: 'Piano',
        description: 'Learn songs, chords and scales at the piano.',
        lang: 'en',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        theme_color: THEME_COLORS.light,
        background_color: THEME_COLORS.light,
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox,
      devOptions: { enabled: false },
    }),
  ],
  resolve: {
    alias: { '@': fromRoot('./src') },
  },
  test: {
    globals: false,
    passWithNoTests: true,
    isolate: false,
    maxWorkers: '50%',
    setupFiles: ['./src/shared/test/setup.ts'],
    testTimeout: 15_000,
    css: false,
    projects: [
      {
        extends: true,
        test: { name: 'unit', environment: 'node', include: ['src/**/*.test.ts', '*.test.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          include: ['src/**/*.test.tsx'],
          testTimeout: 30_000,
          hookTimeout: 20_000,
        },
      },
    ],
    alias: {
      'virtual:pwa-register/react': fromRoot('./src/shared/test/pwa-register.ts'),
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.d.ts',
        'src/**/testing/**',
        'src/shared/test/**',
        'src/main.tsx',
      ],
      thresholds: {
        'src/shared/lib/**': { lines: 90 },
        'src/entities/*/model/**': { lines: 90 },
      },
    },
  },
})
