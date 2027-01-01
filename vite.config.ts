import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import baseUiPackage from '@base-ui/react/package.json' with { type: 'json' }
import tailwindcss from '@tailwindcss/vite'
import { playwright } from '@vitest/browser-playwright'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { VitePWA, type VitePWAOptions } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'
import { PRECACHE_ENGRAVER_LIMIT, PRECACHED_FILES } from './src/shared/config/precache.ts'
import {
  CHOSEN_SAMPLE_SETS,
  CHOSEN_SAMPLES_CACHE,
  PIANO_SAMPLES_CACHE,
  SAMPLE_SETS,
  SAMPLES_BASE,
} from './src/shared/api/audio/sample-files.ts'
import { SETTINGS_STORAGE_KEY, SETTINGS_VERSION } from './src/entities/settings/model/saved-as.ts'
import { reloadOnStaleCode } from './src/app/stale-code.ts'
import { reloadNewest } from './src/app/update-prompt/reload-newest.ts'
import { KIT_OPTIONS_MODULE, kitOptions } from './scripts/kit-options.ts'
import { ownFrame } from './src/shared/lib/testing/own-frame.ts'
import { THEME_ATTRIBUTE } from './packages/tokens/theme-attribute.ts'
import { THEME_COLORS } from './src/shared/config/theme-colors.ts'
import {
  CONTENT_SNAPSHOT_FILE,
  CONTENT_SNAPSHOT_FIXTURE,
  CONTENT_SNAPSHOT_MODULE,
  LESSON_TEXTS_MODULE,
} from './src/shared/api/content/snapshot-file.ts'
import { splitSnapshot } from './src/shared/api/content/split-snapshot.ts'

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url))

const baseUiParts = Object.keys(baseUiPackage.exports)
  .filter((path) => path.startsWith('./') && !path.includes('*') && !path.endsWith('.json'))
  .map((path) => `@base-ui/react/${path.slice(2)}`)
const BROWSER_TEST_DEPS = [
  '@tiptap/extension-heading',
  '@tiptap/extensions',
  '@tiptap/pm/history',
  '@tiptap/pm/model',
  '@tiptap/pm/transform',
  ...baseUiParts,
  '@dnd-kit/core',
  '@dnd-kit/sortable',
  '@dnd-kit/modifiers',
  '@dnd-kit/utilities',
  '@ui-sdk/core/testing',
  'axe-core',
  'vitest-browser-react',
]

const THEME_BOOT = `(function () {
  var theme = 'system'
  try {
    var saved = JSON.parse(localStorage.getItem(${JSON.stringify(SETTINGS_STORAGE_KEY)}) || 'null')
    var chosen = saved && saved.version === ${SETTINGS_VERSION} && saved.state && saved.state.theme
    if (chosen === 'light' || chosen === 'dark') theme = chosen
  } catch (_) {}
  if (theme === 'system') {
    try {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    } catch (_) {
      theme = 'light'
    }
  }
  document.documentElement.setAttribute(${JSON.stringify(THEME_ATTRIBUTE)}, theme)
  var metas = document.querySelectorAll('meta[name="theme-color"]')
  var painted = document.querySelector(
    'meta[name="theme-color"][media="(prefers-color-scheme: ' + theme + ')"]',
  )
  if (painted) for (var i = 0; i < metas.length; i++) metas[i].content = painted.content
})()`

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
        children: `html{background:${THEME_COLORS.light}}html[${THEME_ATTRIBUTE}=dark]{background:${THEME_COLORS.dark};color-scheme:dark}`,
        injectTo: 'head' as const,
      },
      {
        tag: 'script',
        attrs: { id: 'theme-boot' },
        children: THEME_BOOT,
        injectTo: 'head' as const,
      },
    ],
  }
}

function staleCodeReload(): Plugin {
  return {
    name: 'stale-code-reload',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'script',
        attrs: { id: 'stale-code-reload' },
        children: `(${reloadOnStaleCode.toString()})(window, function (reload) {
(${reloadNewest.toString()})(navigator.serviceWorker, reload)
})`,
        injectTo: 'head-prepend',
      },
    ],
  }
}

const FIRST_PAINT_FONTS = [/geist-latin-wght-normal-[\w-]+\.woff2$/]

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

const LAUNCH_MARK = /<img\s+id="launch-mark"[^>]*>/
const STYLESHEETS = /\s*<link rel="stylesheet"[^>]*>/g

function launchMarkFirst(): Plugin {
  return {
    name: 'launch-mark-first',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const icon = readFileSync(fromRoot('./public/favicon.svg')).toString('base64')
        const sheets = html.match(STYLESHEETS) ?? []
        if (!LAUNCH_MARK.test(html) || sheets.length === 0)
          this.error('index.html has no #launch-mark or no stylesheet to draw it before')
        return html
          .replace(STYLESHEETS, '')
          .replace(LAUNCH_MARK, (mark) =>
            [mark.replace('/favicon.svg', `data:image/svg+xml;base64,${icon}`), ...sheets].join(''),
          )
      },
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

const CONTENT_MODULES = [CONTENT_SNAPSHOT_MODULE, LESSON_TEXTS_MODULE]

function contentSnapshot(): Plugin {
  const file = fromRoot(`./${CONTENT_SNAPSHOT_FILE}`)
  let test = false
  return {
    name: 'content-snapshot',
    configResolved({ mode }) {
      test = mode === 'test'
    },
    resolveId(id) {
      if (!CONTENT_MODULES.includes(id)) return undefined
      return test ? fromRoot(`./${CONTENT_SNAPSHOT_FIXTURE}`) : `\0${id}`
    },
    load(id) {
      if (!CONTENT_MODULES.some((name) => id === `\0${name}`)) return undefined
      if (!existsSync(file))
        this.error(
          `${CONTENT_SNAPSHOT_FILE} is missing: run npm run content to pull the published content.`,
        )
      this.addWatchFile(file)
      const { first, lessonTexts } = splitSnapshot(JSON.parse(readFileSync(file, 'utf8')))
      const rows = id === `\0${LESSON_TEXTS_MODULE}` ? lessonTexts : first
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(rows))})`
    },
  }
}

function kitOptionsModule(): Plugin {
  return {
    name: 'kit-options',
    resolveId: (id) => (id === KIT_OPTIONS_MODULE ? `\0${id}` : undefined),
    load: (id) =>
      id === `\0${KIT_OPTIONS_MODULE}`
        ? `export default ${JSON.stringify(kitOptions(fromRoot('./')))}`
        : undefined,
  }
}

const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
const PIANO_SAMPLES = `${SAMPLES_BASE}${SAMPLE_SETS.piano}/`
const CHOSEN_SAMPLES = CHOSEN_SAMPLE_SETS.map((set) => `${SAMPLES_BASE}${set}/`)

const workbox = {
  ...PRECACHED_FILES,
  maximumFileSizeToCacheInBytes: PRECACHE_ENGRAVER_LIMIT,
  runtimeCaching: [
    {
      urlPattern: /\/storage\/v1\/object\/public\/content\//,
      handler: 'CacheFirst',
      options: {
        cacheName: 'content-files',
        cacheableResponse: { statuses: [200] },
        rangeRequests: true,
      },
    },
    {
      urlPattern: new RegExp(literal(PIANO_SAMPLES)),
      handler: 'CacheFirst',
      options: {
        cacheName: PIANO_SAMPLES_CACHE,
        cacheableResponse: { statuses: [200] },
        rangeRequests: true,
      },
    },
    {
      urlPattern: new RegExp(CHOSEN_SAMPLES.map(literal).join('|')),
      handler: 'CacheFirst',
      options: {
        cacheName: CHOSEN_SAMPLES_CACHE,
        cacheableResponse: { statuses: [200] },
        rangeRequests: true,
      },
    },
  ],
  navigateFallback: '/index.html',
} satisfies VitePWAOptions['workbox']

export default defineConfig({
  define: {
    __APP_BUILD__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev'),
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
  },
  server: { watch: { ignored: [fromRoot('./.claude/**')] } },
  plugins: [
    requireBackendEnv(),
    kitOptionsModule(),
    contentSnapshot(),
    react(),
    tailwindcss(),
    themeColorMeta(),
    staleCodeReload(),
    preloadFonts(),
    launchMarkFirst(),
    VitePWA({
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
        shortcuts: [
          { name: 'Metronome', url: '/practice/metronome' },
          { name: 'Tuner', url: '/practice/tuner' },
          { name: 'Sight-reading', url: '/practice/sight-reading' },
          { name: 'Songs', url: '/songs/all' },
        ].map((shortcut) => ({
          ...shortcut,
          icons: [{ src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' }],
        })),
        file_handlers: [
          {
            action: '/songs/all',
            accept: {
              'application/vnd.recordare.musicxml+xml': ['.musicxml'],
              'application/vnd.recordare.musicxml': ['.mxl'],
              'application/x-musescore': ['.mscz'],
              'application/x-musescore+xml': ['.mscx'],
              'audio/midi': ['.mid', '.midi'],
            },
          },
        ],
      },
      workbox,
    }),
  ],
  resolve: {
    alias: { '@': fromRoot('./src') },
  },
  test: {
    passWithNoTests: true,
    setupFiles: ['src/shared/i18n/testing/all-english.ts', 'src/shared/lib/testing/own-globals.ts'],
    restoreMocks: true,
    coverage: { include: ['src', 'packages'], exclude: ['src/**/testing/**', 'src/main.tsx'] },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['{src,packages}/**/*.test.ts'],
          isolate: false,
          css: { include: [/\.css\?raw$/] },
        },
      },
      {
        extends: true,
        optimizeDeps: { include: BROWSER_TEST_DEPS },
        test: {
          name: 'browser',
          include: ['{src,packages}/**/*.test.tsx'],
          setupFiles: ['src/shared/lib/testing/fresh-page.ts'],
          maxWorkers: 2,
          browser: {
            enabled: true,
            commands: { ownFrame },
            headless: true,
            provider: playwright({
              launchOptions: { executablePath: process.env.CHROMIUM_PATH },
              contextOptions: { reducedMotion: 'reduce' },
            }),
            instances: [
              { browser: 'chromium', name: 'phone', viewport: { width: 402, height: 874 } },
              { browser: 'chromium', name: 'laptop', viewport: { width: 1710, height: 1000 } },
            ],
          },
        },
      },
    ],
  },
})
