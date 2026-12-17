import type { KnipConfig } from 'knip'

export default {
  entry: [
    'scripts/**/*.mjs',
    '.claude/**/*.mjs',
    'src/app/content/export-content.ts',
    'src/app/content/content-json-schemas.ts',
    'src/app/content/content-sources.ts',
  ],
  project: ['src/**/*.{ts,tsx,css}', 'scripts/**/*.mjs', '.claude/**/*.mjs', '*.ts'],
  ignore: ['supabase/functions/**'],
  ignoreBinaries: ['ffmpeg', 'ffprobe'],
  ignoreDependencies: ['@playwright/test'],
  compilers: {
    css: (text: string) =>
      [...text.matchAll(/@import\s+['"]([^'"]+)['"]/g)]
        .map(([, path]) => `import '${path}'`)
        .join('\n'),
  },
} satisfies KnipConfig
