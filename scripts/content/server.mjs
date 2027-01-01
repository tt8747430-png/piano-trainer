import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import { contentSnapshot } from './snapshot-plugin.ts'

export const root = fileURLToPath(new URL('../..', import.meta.url))

export const contentServer = (from = 'none') =>
  createServer({
    root,
    configFile: false,
    define: { __APP_BUILD__: JSON.stringify('content'), __APP_VERSION__: JSON.stringify('0.0.0') },
    plugins: [contentSnapshot({ from: () => from, lessonTextsApart: false })],
    optimizeDeps: { noDiscovery: true, include: [] },
    resolve: { alias: { '@': `${root}src` } },
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  })

export const appServer = () =>
  createServer({
    root,
    mode: 'test',
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    logLevel: 'error',
  })
