import { defineConfig, globalIgnores } from 'eslint/config'
import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import boundaries from 'eslint-plugin-boundaries'
import i18next from 'eslint-plugin-i18next'
import globals from 'globals'

const FSD_LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']
const SLICED_LAYERS = ['pages', 'widgets', 'features', 'entities']
const KERNEL = ['music', 'notation', 'arrangement', 'exercise']
const fsdDependencyRules = [
  // A layer takes from the layers below it; within its own layer, only from its own files.
  ...FSD_LAYERS.map((from) => ({
    from: { element: { type: from } },
    allow: [
      ...[...FSD_LAYERS.slice(FSD_LAYERS.indexOf(from) + 1), ...KERNEL].map((type) => ({
        to: { element: { type } },
      })),
      { to: { element: { type: from } }, dependency: { relationship: { to: 'internal' } } },
    ],
  })),
  // An entity reaches another only through the cross-import file that one keeps for it,
  // entities/<other>/@x/<itself>.ts (Feature-Sliced Design's @x notation).
  {
    from: { element: { type: 'entities' } },
    allow: {
      to: { element: { type: 'entities', fileInternalPath: '@x/{{from.captured.slice}}.ts' } },
    },
  },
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
    disallow: {
      to: { element: { type: SLICED_LAYERS, fileInternalPath: '!{index.ts,@x/*.ts}' } },
      dependency: { relationship: { to: '!internal' } },
    },
    message:
      'Import another slice through its index.ts (e.g. @/entities/settings), never a deep path.',
  },
]

const SYMBOLS_IN_JSX = [
  '·',
  '–',
  '—',
  '-',
  '(',
  ')',
  '/',
  '=',
  '?',
  '×',
  '›',
  '↑',
  '↓',
  '↵',
  '✓',
  '●',
  '0',
  '3',
  '4',
  '−50',
  '+50',
  '6°',
  'Esc',
  'A',
  'Aa',
  'C',
  'G',
  'm',
  'IV',
  'C⁶',
  '(C)',
  '(p)',
  '8ve',
  'tr',
  'cr.',
  'poco',
  'poco a p.',
  'molto',
  'Allo',
  'c.♩',
  '♩÷2',
  '♩×2',
  '𝄞',
  '𝆗',
  '𝅘𝅥𝅮=𝅘𝅥𝅮',
  '𝆮⌒𝆮',
  '𝆮 𝆮',
]
const TEXT_PROPS =
  '/^(aria-label|aria-description|aria-roledescription|aria-valuetext|aria-placeholder|title|alt|placeholder|label|tip|detail|description|hint|info|meaning|decrease|increase|caption|heading|subtitle|secondary|summary|empty)$/'
const TEXT_PROP = `JSXAttribute[name.name=${TEXT_PROPS}]`
const WORDS = 'Literal[value=/\\p{L}/u]'
const GLUE = 'TemplateLiteral > TemplateElement[value.raw=/[\\p{L}:(),+−]/u]'
const literalText = (selector) => ({
  selector,
  message: 'Text a person sees or hears comes from the translation files (t, Trans).',
})

export default defineConfig(
  globalIgnores(['dist', 'dev-dist', 'coverage', 'public', '.claude', '.impeccable', 'piano-data']),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite(),
    ],
    languageOptions: { globals: globals.browser },
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: { project: './tsconfig.json' },
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'pages', pattern: 'src/pages/*', capture: ['slice'] },
        { type: 'widgets', pattern: 'src/widgets/*', capture: ['slice'] },
        { type: 'features', pattern: 'src/features/*', capture: ['slice'] },
        { type: 'entities', pattern: 'src/entities/*', capture: ['slice'] },
        { type: 'music', pattern: 'src/shared/lib/music' },
        { type: 'notation', pattern: 'src/shared/lib/notation' },
        { type: 'arrangement', pattern: 'src/shared/lib/arrangement' },
        { type: 'exercise', pattern: 'src/shared/lib/exercise' },
        { type: 'shared', pattern: 'src/shared' },
      ],
      'boundaries/ignore': ['**/*.test.ts'],
    },
    rules: {
      'no-empty': ['error', { allowEmptyCatch: true }],
      // An object's shape is an interface (TypeScript's handbook: interface until a type alias is needed).
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'boundaries/dependencies': ['error', { default: 'disallow', policies: fsdDependencyRules }],
    },
  },
  {
    files: ['*.ts', 'src/**/*.test.ts'],
    languageOptions: { globals: globals.node },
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
                'The music kernel, the notation kernel, the arrangement engine and the exercises import no package.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    plugins: { i18next },
    rules: {
      'i18next/no-literal-string': [
        'error',
        {
          mode: 'jsx-text-only',
          words: {
            exclude: SYMBOLS_IN_JSX.map((symbol) => symbol.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
          },
        },
      ],
      'no-restricted-syntax': [
        'error',
        literalText(`${TEXT_PROP} > ${WORDS}`),
        literalText(`${TEXT_PROP} > JSXExpressionContainer > ${WORDS}`),
        literalText(`${TEXT_PROP} > JSXExpressionContainer > ConditionalExpression > ${WORDS}`),
        literalText(`${TEXT_PROP} > JSXExpressionContainer > ${GLUE}`),
      ],
    },
  },
  {
    files: ['src/app/router.tsx', 'src/shared/ui/primitives/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
)
