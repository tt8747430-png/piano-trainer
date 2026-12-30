import { readdirSync } from 'node:fs'
import ts from 'typescript'

export interface KitOption {
  readonly name: string
  readonly type: string
  readonly required: boolean
  readonly preset?: string
  readonly values?: readonly (string | number)[]
}

export interface KitPart {
  readonly from: string
  readonly options: readonly KitOption[]
}

export const KIT_OPTIONS_MODULE = 'virtual:kit-options'

const ENTRIES = {
  'music/smufl/index.ts': '@piano/ui/smufl',
  'music/score/index.ts': '@piano/ui/score',
  'music/index.ts': '@piano/ui/music',
} as const
const BLOCKS = [
  '@/entities/library',
  '@/features/edit-score',
  '@/features/manage-items',
  '@/features/playback',
  '@/features/progress',
  '@/features/share',
  '@/widgets/app-nav',
  '@/widgets/collection',
  '@/widgets/document',
  '@/widgets/item-head',
  '@/widgets/player',
  '@/widgets/player-setup',
  '@/widgets/practice-days',
  '@/widgets/progression',
  '@/widgets/score-panels',
  '@/widgets/score-view',
  '@/widgets/settings-screen',
]
const LONG = 90
const PLAIN = new Set(['disabled', 'placeholder'])
const BASE_UI = new Set([
  'disabled',
  'value',
  'checked',
  'min',
  'max',
  'step',
  'onValueChange',
  'onCheckedChange',
])
const FORMAT =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope

const bare = (type: string) => /^\((\([^()]*\) => [^()|]+)\)$/.exec(type)?.[1] ?? type
const NODE = 'ReactNode'
const IN_NODE = new Set(['string', 'number', 'boolean', `${NODE} & string`])
const partsOf = (type: string) => (/[({<]/.test(type) ? [type] : type.split(' | '))

function together(written: readonly string[]): string {
  const types = new Set(written.flatMap(partsOf))
  if (types.has(NODE)) for (const type of IN_NODE) types.delete(type)
  if (types.has('true') && types.has('false')) {
    types.delete('true')
    types.delete('false')
    types.add('boolean')
  }
  const all = [...types]
  return all.length === 1
    ? all.map(bare).join('')
    : all.map((type) => (bare(type).includes('=>') ? `(${bare(type)})` : type)).join(' | ')
}

export function kitOptions(root: string): Record<string, KitPart> {
  const kit = `${root}packages/ui/src/`
  const blockFile = (from: string) => `${from.replace('@/', `${root}src/`)}/index.ts`
  const entries = [
    `${kit}index.ts`,
    ...readdirSync(`${kit}primitives`).map((file) => `${kit}primitives/${file}`),
    ...Object.keys(ENTRIES).map((file) => kit + file),
    ...BLOCKS.map(blockFile),
  ]
  const config: { config?: { compilerOptions?: object } } = ts.readConfigFile(
    `${root}tsconfig.app.json`,
    (path) => ts.sys.readFile(path),
  )
  const { options } = ts.convertCompilerOptionsFromJson(config.config?.compilerOptions, root)
  const program = ts.createProgram(entries, { ...options, noEmit: true })
  const checker = program.getTypeChecker()
  const ours = (symbol: ts.Symbol) =>
    symbol.declarations?.some(({ parent }) => {
      const { fileName } = parent.getSourceFile()
      return fileName.startsWith(kit) || fileName.startsWith(`${root}src/`)
    }) ?? false
  const given = (symbol: ts.Symbol) =>
    symbol.declarations?.some((each) =>
      (each.getSourceFile().fileName.includes('/@base-ui/') ? BASE_UI : PLAIN).has(symbol.name),
    ) ?? false

  function typeOf(symbol: ts.Symbol, at: ts.Node): string {
    const own = symbol.valueDeclaration
    const source = own && ts.isPropertySignature(own) ? own.type?.getText() : undefined
    const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, at))
    const spelled = checker.typeToString(type, at, FORMAT).replaceAll('"', "'")
    const full = /\bReactPortal\b/.test(spelled) ? NODE : spelled
    const text = full.length > LONG || /=>|<|\{|bigint/.test(full) ? (source ?? full) : full
    const said = text
      .replace(/\s+/g, ' ')
      .replace(/, eventDetails: [\w.]+\)/, ')')
      .replace(/( \| (undefined|null))+$/, '')
      .trim()
    return source && /\bnull\b/.test(source) && !said.includes('null') ? `${said} | null` : said
  }

  function valuesOf(symbol: ts.Symbol, at: ts.Node): readonly (string | number)[] {
    const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, at))
    const each = type.isUnion() ? type.types : [type]
    const values = each.flatMap((one) =>
      one.isStringLiteral() || one.isNumberLiteral() ? [one.value] : [],
    )
    const shapes = each.filter((one) => one.flags & ts.TypeFlags.Object)
    return values.length + shapes.length === each.length ? values : []
  }

  function presetsOf(declaration: ts.Node): Map<string, string> {
    const first = ts.isFunctionLike(declaration) ? declaration.parameters[0]?.name : undefined
    if (!first || !ts.isObjectBindingPattern(first)) return new Map()
    return new Map(
      first.elements.flatMap(({ initializer, name, propertyName }): [string, string][] =>
        initializer ? [[(propertyName ?? name).getText(), initializer.getText()]] : [],
      ),
    )
  }

  const realOf = (symbol: ts.Symbol) =>
    symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol

  function optionsOf(symbol: ts.Symbol): readonly KitOption[] {
    const real = realOf(symbol)
    const at = real.valueDeclaration
    if (!at || !ours(real)) return []
    const call = checker.getTypeOfSymbolAtLocation(real, at).getCallSignatures().at(-1)
    const first = call?.getParameters()[0]
    if (!first) return []
    const presets = presetsOf(call.declaration ?? at)
    const type = checker.getTypeOfSymbolAtLocation(first, at)
    const found = new Map<
      string,
      { types: Set<string>; values: Set<string | number>; required: boolean }
    >()
    for (const part of type.isUnion() ? type.types : [type])
      for (const each of checker
        .getPropertiesOfType(part)
        .filter((one) => ours(one) || given(one))) {
        const known = found.get(each.name) ?? {
          types: new Set<string>(),
          values: new Set<string | number>(),
          required: true,
        }
        const written = typeOf(each, at)
        if (written !== 'undefined' && written !== 'never') known.types.add(written)
        for (const value of valuesOf(each, at)) known.values.add(value)
        if (each.flags & ts.SymbolFlags.Optional) known.required = false
        found.set(each.name, known)
      }
    return [...found].map(([name, { types, values, required }]) => {
      const preset = presets.get(name)
      return {
        name,
        type: together([...types]),
        required,
        ...(preset === undefined ? {} : { preset }),
        ...(values.size === 0 ? {} : { values: [...values] }),
      }
    })
  }

  const froms = new Map<string, string>([
    ...Object.entries(ENTRIES).map(([file, from]): [string, string] => [kit + file, from]),
    ...BLOCKS.map((from): [string, string] => [blockFile(from), from]),
  ])
  const fromOf = (file: string) => {
    const entry = froms.get(file)
    if (entry) return entry
    const primitive = /primitives\/(.+)\.tsx?$/.exec(file)?.[1]
    return primitive ? `@piano/ui/primitives/${primitive}` : '@piano/ui'
  }

  return Object.fromEntries(
    entries.toReversed().flatMap((file) => {
      const source = program.getSourceFile(file)
      const module = source && checker.getSymbolAtLocation(source)
      return (module ? checker.getExportsOfModule(module) : [])
        .filter(({ name }) => /^[A-Z]/.test(name) && name !== name.toUpperCase())
        .filter((symbol) => realOf(symbol).valueDeclaration)
        .map((symbol): [string, KitPart] => [
          symbol.name,
          { from: fromOf(file), options: optionsOf(symbol) },
        ])
    }),
  )
}
