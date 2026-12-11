import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = resolve(import.meta.dirname, '..')

const SCALE = [
  'control',
  'card',
  'sheet',
  'pill',
  'key-black',
  'key-white',
  'thumb',
  'menu',
  'tile',
  'mark',
  'keys',
  'none',
  '[inherit]',
]

const ALLOWED_PATHS = ['shared/ui/primitives/']

const PENDING: readonly string[] = ['pages/account/ui/SocialButtons.tsx']

const DRAWINGS: Readonly<Record<string, readonly string[]>> = {
  'shared/ui/MiniKeys.tsx': ['rounded-b-[5px]', 'rounded-b-[3px]'],
  'widgets/chord-views/ui/ChordChip.tsx': ['rounded-[0.3125em]'],
  'pages/profile/ui/WeekCard.tsx': ['rounded-t-[2px]'],
  'shared/ui/Band.tsx': ['rounded-[1px]'],
  'widgets/score-band/ui/RecordRow.tsx': ['rounded-[2px]'],
}

const CORNER =
  /(?<![\w-])rounded(?:-(?:tl|tr|bl|br|ss|se|es|ee|t|b|l|r|s|e))?(?:-([\w[\]().%-]+))?(?![\w-])/g

const CSS_RADIUS = /border(?:-[a-z]+)*-radius:\s*([^;]+);/g

const CSS_ALLOWED = new Set(['styles/theme.css:1.75rem', 'styles/theme.css:var(--block-radius)'])

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return filesUnder(path)
    return /\.(tsx?|css)$/.test(entry.name) ? [path] : []
  })
}

const files = filesUnder(SRC)
  .map((path) => ({ path: relative(SRC, path), text: readFileSync(path, 'utf8') }))
  .filter(
    ({ path }) =>
      !ALLOWED_PATHS.some((allowed) => path.startsWith(allowed)) && !/\.test\.tsx?$/.test(path),
  )

describe('the shape scale', () => {
  it('names only the scale’s corners in a class', () => {
    const oneOffs = files
      .filter(({ path }) => !PENDING.includes(path))
      .flatMap(({ path, text }) =>
        [...text.matchAll(CORNER)]
          .filter((match) => match[1] !== undefined && !SCALE.includes(match[1]))
          .filter((match) => !DRAWINGS[path]?.includes(match[0]))
          .map((match) => `${path}: ${match[0]}`),
      )
    expect(oneOffs).toEqual([])
  })

  it('writes a corner in CSS only through a scale token', () => {
    const oneOffs = files
      .filter(({ path }) => path.endsWith('.css'))
      .flatMap(({ path, text }) =>
        [...text.matchAll(CSS_RADIUS)]
          .map((match) => match[1]!.trim())
          .filter(
            (value) =>
              !/^var\(--radius-(control|card|sheet|pill)\)$/.test(value) &&
              value !== '0' &&
              value !== 'inherit' &&
              !CSS_ALLOWED.has(`${path}:${value}`),
          )
          .map((value) => `${path}: ${value}`),
      )
    expect(oneOffs).toEqual([])
  })

  it('maps Tailwind’s own sizes, which the primitives keep, onto the scale', () => {
    const theme = readFileSync(join(SRC, 'styles/theme.css'), 'utf8')
    for (const size of ['xs', 'sm', 'md', 'lg', 'xl', '2xl'])
      expect(theme).toContain(`--radius-${size}: var(--radius-control);`)
    expect(theme).toContain('--radius-3xl: var(--radius-card);')
    expect(theme).toContain('--radius-4xl: var(--radius-sheet);')
  })

  it('fails a one-off it is shown', () => {
    const found = [...'p-2 rounded-lg first:rounded-t-[3px] rounded-card'.matchAll(CORNER)].map(
      (match) => match[1],
    )
    expect(found.filter((size) => size !== undefined && !SCALE.includes(size))).toEqual([
      'lg',
      '[3px]',
    ])
  })
})
