import type { KnipConfig } from 'knip'

export default {
  workspaces: {
    '.': {
      entry: [
        'scripts/**/*.mjs',
        '.claude/**/*.mjs',
        'src/app/content/snapshot.ts',
        'src/app/content/content-json-schemas.ts',
      ],
      project: ['src/**/*.{ts,tsx,css}', 'scripts/**/*.mjs', '.claude/**/*.mjs', '*.ts'],
    },
    'packages/*': { project: ['**/*.{ts,tsx,css}'] },
  },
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
