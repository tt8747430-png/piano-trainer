import {
  CHOSEN_SAMPLE_SETS,
  SAMPLE_MANIFEST,
  SAMPLE_SETS,
  SAMPLES_BASE,
} from '../api/audio/sample-files.ts'

export const PRECACHE_ENGRAVER_LIMIT = 10 * 1024 * 1024

const SAMPLES = SAMPLES_BASE.slice(1)

export const PRECACHED_FILES = {
  globPatterns: [
    '**/*.{js,css,html,svg,png,webp,ico,woff2,m4a,wav,glb,wasm}',
    'assets/{Petaluma,Leland}-*.json',
    `${SAMPLES}*/${SAMPLE_MANIFEST}`,
  ],
  globIgnores: [
    '**/apple-splash-*.png',
    '**/SourceEditor-*.js',
    '**/admin-????????.js',
    '**/design-????????.js',
    '**/design-system-????????.js',
    ...[SAMPLE_SETS.piano, ...CHOSEN_SAMPLE_SETS].map((set) => `${SAMPLES}${set}/**/*.m4a`),
  ],
}
