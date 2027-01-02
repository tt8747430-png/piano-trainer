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
const PACKAGES = ['tokens', 'ui']
const eachLayerTakesFromTheLayersBelow = FSD_LAYERS.map((from) => ({
  from: { element: { type: from } },
  allow: [
    ...[...FSD_LAYERS.slice(FSD_LAYERS.indexOf(from) + 1), ...KERNEL, ...PACKAGES].map((type) => ({
      to: { element: { type } },
    })),
    { to: { element: { type: from } }, dependency: { relationship: { to: 'internal' } } },
  ],
}))
const entitiesMeetThroughTheirCrossImportFiles = {
  from: { element: { type: 'entities' } },
  allow: {
    to: { element: { type: 'entities', fileInternalPath: '@x/{{from.captured.slice}}.ts' } },
  },
}
const fsdDependencyRules = [
  ...eachLayerTakesFromTheLayersBelow,
  entitiesMeetThroughTheirCrossImportFiles,
  {
    from: { element: { type: 'ui' } },
    allow: ['ui', 'tokens', 'music', 'notation', 'arrangement'].map((type) => ({ to: { type } })),
  },
  { from: { element: { type: 'tokens' } }, allow: [{ to: { type: 'tokens' } }] },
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
const UNCHECKED_ELEMENT = {
  selector:
    'CallExpression[callee.property.name=/^(querySelector|querySelectorAll|closest)$/][typeArguments]',
  message:
    'A type argument here is an unchecked cast: find the element with elementIn, elementsIn or closestOf from @piano/ui/lib.',
}
const WHOLE_MODULE_AT_ONCE = {
  selector:
    'ImportExpression[source.value=/^@(piano|\\u002F(widgets|features|entities|shared))\\u002F/]',
  message:
    'Asking for a whole module gives all of it to every page that uses one part: import() a file beside this one that takes only what it needs.',
}
const TOKEN_VALUES =
  'text-\\[(13|15)px\\]|text-\\[0\\.(8125|9375)rem\\]|ease-\\[cubic-bezier\\(0\\.22,1,0\\.36,1\\)\\]'
const tokenValue = (node) => ({
  selector: `${node}[value${node === 'Literal' ? '' : '.raw'}=/${TOKEN_VALUES}/]`,
  message:
    'This value has a design token: text-footnote (13px), text-subhead (15px), ease-out (--ease-out).',
})
const HAND_WRITTEN_TOKENS = [tokenValue('Literal'), tokenValue('TemplateElement')]
const literalText = (selector) => ({
  selector,
  message: 'Text a person sees or hears comes from the translation files (t, Trans).',
})
const TOOL_DIRECTIVE =
  /^(\/\s*<reference\b|\*?\s*@vitest-environment\b|\*\s*@type\s*\{import\(|!|\s*@license\b)/

const codeRules = {
  rules: {
    'no-comment': {
      meta: {
        type: 'suggestion',
        messages: {
          comment:
            "No comments: a name says what a thing is, the area's spec says why. Only a tool's directive or a licence notice stays.",
        },
        schema: [],
      },
      create: (context) => ({
        Program: () => {
          for (const comment of context.sourceCode.getAllComments())
            if (!TOOL_DIRECTIVE.test(comment.value))
              context.report({ loc: comment.loc, messageId: 'comment' })
        },
      }),
    },
  },
}

export default defineConfig(
  globalIgnores(['dist', 'coverage', 'public', '.claude', '.impeccable']),
  { linterOptions: { noInlineConfig: true, reportUnusedInlineConfigs: 'error' } },
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    plugins: { code: codeRules },
    rules: { 'code/no-comment': 'error' },
  },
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
        { type: 'music', pattern: 'packages/music/src/theory' },
        { type: 'notation', pattern: 'packages/music/src/notation' },
        { type: 'arrangement', pattern: 'packages/music/src/arrangement' },
        { type: 'exercise', pattern: 'src/shared/lib/exercise' },
        { type: 'shared', pattern: 'src/shared' },
        { type: 'tokens', pattern: 'packages/tokens' },
        { type: 'ui', pattern: 'packages/ui' },
      ],
      'boundaries/ignore': ['**/*.test.ts', 'packages/**/*.test.tsx'],
    },
    rules: {
      'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-restricted-syntax': [
        'error',
        UNCHECKED_ELEMENT,
        WHOLE_MODULE_AT_ONCE,
        ...HAND_WRITTEN_TOKENS,
      ],
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      'boundaries/dependencies': ['error', { default: 'disallow', policies: fsdDependencyRules }],
    },
  },
  {
    files: ['*.ts', '{src,packages}/**/*.test.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['packages/music/src/**/*.ts', 'src/shared/lib/exercise/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\.{1,2}/|@/|@piano/music)',
              message:
                'The music kernel, the notation kernel, the arrangement engine and the exercises import no package.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['{src,packages}/**/*.tsx'],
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
        UNCHECKED_ELEMENT,
        WHOLE_MODULE_AT_ONCE,
        ...HAND_WRITTEN_TOKENS,
        literalText(`${TEXT_PROP} > ${WORDS}`),
        literalText(`${TEXT_PROP} > JSXExpressionContainer > ${WORDS}`),
        literalText(`${TEXT_PROP} > JSXExpressionContainer > ConditionalExpression > ${WORDS}`),
        literalText(`${TEXT_PROP} > JSXExpressionContainer > ${GLUE}`),
      ],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-syntax': ['error', UNCHECKED_ELEMENT, ...HAND_WRITTEN_TOKENS] },
  },
  {
    files: ['src/app/composition-root.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/features/edit-text',
              message:
                'It brings the lesson text parser into the first load: import() it when an admin publishes.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/router.tsx', 'packages/ui/src/primitives/**/*.{ts,tsx}'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
)
