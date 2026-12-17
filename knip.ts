import type { KnipConfig } from 'knip'

export default {
  entry: [
    'scripts/**/*.mjs',
    '.claude/**/*.mjs',
    'src/app/content/snapshot.ts',
    'src/app/content/content-json-schemas.ts',
    'src/app/content/file-rows.ts',
    'src/entities/course/content/index.ts',
    'src/entities/lesson/content/index.ts',
    'src/entities/lesson/content/journeys.ts',
    'src/entities/piece/content/pieces.ts',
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
