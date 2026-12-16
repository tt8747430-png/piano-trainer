import { defineConfig, globalIgnores } from 'eslint/config'
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import boundaries from 'eslint-plugin-boundaries'
import globals from 'globals'

const FSD_LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']
const SLICED_LAYERS = ['pages', 'widgets', 'features', 'entities']
const KERNEL = ['music', 'notation', 'arrangement', 'exercise']
const fsdDependencyRules = [
  ...FSD_LAYERS.map((from) => ({
    from: { element: { type: from } },
    allow: [...FSD_LAYERS.slice(FSD_LAYERS.indexOf(from)), ...KERNEL].map((type) => ({
      to: { element: { type } },
    })),
  })),
  { from: { element: { type: 'music' } }, allow: [{ to: { type: 'music' } }] },
  {
    from: { element: { type: 'notation' } },
    allow: [{ to: { type: 'music' } }, { to: { type: 'notation' } }],
  },
  {
    from: { element: { type: 'arrangement' } },
    allow: [{ to: { type: 'music' } }, { to: { type: 'arrangement' } }],
  },
  {
    from: { element: { type: 'exercise' } },
    allow: [
      { to: { type: 'music' } },
      { to: { type: 'arrangement' } },
      { to: { type: 'exercise' } },
    ],
  },
  {
    from: { element: { type: 'pages' } },
    disallow: { to: { element: { type: 'pages' } } },
    message:
      'A page imports no other page: move what they share into a widget. See piano-data/CLAUDE.md → Architecture.',
  },
  {
    disallow: {
      to: { element: { type: SLICED_LAYERS }, internalPath: '!index.ts' },
      dependency: { relationship: { to: '!internal' } },
    },
    message:
      'Import another slice through its index.ts (e.g. @/entities/settings), never a deep path. See piano-data/CLAUDE.md → Architecture.',
  },
]

export default defineConfig(
  globalIgnores([
    'dist',
    'dev-dist',
    'coverage',
    'node_modules',
    'public',
    '.claude',
    '.impeccable',
    'piano-data',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      'react-refresh': reactRefresh,
      boundaries,
    },
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
        node: true,
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'pages', pattern: 'src/pages/*' },
        { type: 'widgets', pattern: 'src/widgets/*' },
        { type: 'features', pattern: 'src/features/*' },
        { type: 'entities', pattern: 'src/entities/*' },
        { type: 'music', pattern: 'src/shared/lib/music' },
        { type: 'notation', pattern: 'src/shared/lib/notation' },
        { type: 'arrangement', pattern: 'src/shared/lib/arrangement' },
        { type: 'exercise', pattern: 'src/shared/lib/exercise' },
        { type: 'shared', pattern: 'src/shared' },
      ],
      'boundaries/ignore': ['**/*.test.{ts,tsx}'],
    },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'boundaries/dependencies': ['error', { default: 'disallow', policies: fsdDependencyRules }],
    },
  },
  {
    files: ['src/shared/lib/{music,notation,arrangement,exercise}/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\.{1,2}/|@/)',
              message:
                'The music kernel, the notation kernel, the arrangement engine and the exercises import no package. See piano-data/CLAUDE.md → Architecture.',
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      'src/app/router.tsx',
      'src/shared/ui/primitives/**/*.{ts,tsx}',
      'src/app/testing/**',
      'src/shared/test/**',
      '**/*.test.{ts,tsx}',
    ],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
)
