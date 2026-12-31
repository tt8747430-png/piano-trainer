import { DYNAMICS, dynamicText, qualifiesAfter, type Dynamic, type DynamicQualifier } from './marks'
import type { HairpinForm } from './spans'

export interface TypedLevel {
  readonly dynamic: Dynamic
  readonly qualifier?: DynamicQualifier
  readonly words?: string
  readonly wordsFirst?: true
  readonly bracketed?: true
}

export interface TypedGradual {
  readonly form: HairpinForm
  readonly words?: true
  readonly niente?: true
  readonly pocoAPoco?: true
  readonly qualifier?: 'poco' | 'molto'
}

export interface TypedDynamics {
  readonly levels: readonly (TypedLevel | null)[]
  readonly graduals: readonly TypedGradual[]
}

const QUALIFIERS: ReadonlyMap<string, DynamicQualifier> = new Map([
  ['sub', 'subito'],
  ['sub.', 'subito'],
  ['subito', 'subito'],
  ['poco', 'poco'],
  ['molto', 'molto'],
  ['più', 'piu'],
  ['piu', 'piu'],
  ['meno', 'meno'],
  ['poss', 'possibile'],
  ['poss.', 'possibile'],
  ['possibile', 'possibile'],
])

const LEADS_ITS_WORDS: ReadonlySet<DynamicQualifier> = new Set(['subito', 'possibile'])

const NIENTE: ReadonlySet<string> = new Set(['n', 'o', 'niente'])

const GRADUAL =
  /(?:(?<=^|\s)(poco a poco)\s+)?(?:(?<=^|\s)(poco|molto)\s*)?(?:([<>])|(?<=^|\s)(cresc(?:endo)?|decresc(?:endo)?|dim(?:inuendo)?)(?:\.{1,3}|…)?(?=\s|$))/giu

const dynamicNamed = (word: string): Dynamic | undefined =>
  DYNAMICS.find((each) => each === word.toLowerCase())

const qualifierNamed = (words: readonly string[]): DynamicQualifier | undefined =>
  words.length === 1 ? QUALIFIERS.get((words[0] ?? '').toLowerCase()) : undefined

function readLevel(typed: string): TypedLevel | null {
  const inBrackets = /^(.*)\(\s*([^()]+?)\s*\)(.*)$/u.exec(typed)
  const said = inBrackets ? inBrackets.slice(1).join(' ') : typed
  const words = said.split(/\s+/u).filter(Boolean)
  const at = words.findIndex(dynamicNamed)
  const dynamic = dynamicNamed(words[at] ?? '')
  if (!dynamic || /[()]/u.test(said)) return null
  const before = words.slice(0, at)
  const after = words.slice(at + 1)
  const leading = qualifierNamed(before)
  if (leading && qualifiesAfter(leading)) return null
  const next = leading ? undefined : qualifierNamed(after.slice(0, 1))
  const following =
    next && (after.length === 1 || LEADS_ITS_WORDS.has(next)) && before.length === 0
      ? next
      : undefined
  const qualifier = leading ?? following
  const first = leading ? [] : before
  const last = following ? after.slice(1) : after
  if (first.length > 0 && last.length > 0) return null
  const own = [...first, ...last].join(' ')
  return {
    dynamic,
    ...(qualifier ? { qualifier } : {}),
    ...(own ? { words: own } : {}),
    ...(first.length > 0 ? { wordsFirst: true } : {}),
    ...(inBrackets ? { bracketed: true } : {}),
  }
}

interface FoundGradual {
  readonly gradual: TypedGradual
  readonly from: number
  readonly to: number
}

function foundGraduals(typed: string): FoundGradual[] | null {
  const found: FoundGradual[] = []
  for (const match of typed.matchAll(GRADUAL)) {
    const [whole, little, qualifier, sign, word] = match
    if (little && sign) return null
    const grows = sign === '<' || word?.toLowerCase().startsWith('cresc') === true
    found.push({
      from: match.index,
      to: match.index + whole.length,
      gradual: {
        form: grows ? 'cresc' : 'dim',
        ...(word ? { words: true } : {}),
        ...(little ? { pocoAPoco: true } : {}),
        ...(qualifier ? { qualifier: qualifier.toLowerCase() === 'poco' ? 'poco' : 'molto' } : {}),
      },
    })
  }
  return found
}

export function readTypedDynamics(typed: string): TypedDynamics | null {
  const found = foundGraduals(typed)
  if (!found) return null
  const said = [...found, undefined].map((next, at) =>
    typed.slice(found[at - 1]?.to ?? 0, next?.from).trim(),
  )
  const vanishes = said.map((text) => NIENTE.has(text.toLowerCase()))
  const levels: (TypedLevel | null)[] = []
  for (const [at, text] of said.entries()) {
    const before = found[at - 1]?.gradual.form
    const after = found[at]?.gradual.form
    const level = vanishes[at] || text === '' ? null : readLevel(text)
    if (vanishes[at]) {
      if (before === 'cresc' || after === 'dim' || !(before ?? after)) return null
    } else if (text === '') {
      if (before === after) return null
    } else if (!level) return null
    levels.push(level)
  }
  return {
    levels,
    graduals: found.map(({ gradual }, at) =>
      vanishes[gradual.form === 'cresc' ? at : at + 1] ? { ...gradual, niente: true } : gradual,
    ),
  }
}

const levelText = (level: TypedLevel): string =>
  dynamicText({
    dynamic: level.dynamic,
    ...(level.qualifier ? { dynamicQualifier: level.qualifier } : {}),
    ...(level.words ? { dynamicWords: level.words } : {}),
    ...(level.wordsFirst ? { dynamicWordsFirst: true } : {}),
    ...(level.bracketed ? { dynamicEditorial: true } : {}),
  })

export function typedDynamicsText({ levels, graduals }: TypedDynamics): string {
  const written = levels.map((level, at) => {
    if (level) return levelText(level)
    const before = graduals[at - 1]
    const after = graduals[at]
    const vanishes =
      (before?.form === 'dim' && before.niente) || (after?.form === 'cresc' && after.niente)
    return vanishes ? 'n' : ''
  })
  return written.reduce((text, level, at) => {
    const gradual = graduals[at - 1]
    if (!gradual) return level
    const sign = gradual.form === 'cresc' ? '<' : '>'
    const said = [
      gradual.pocoAPoco && gradual.words ? 'poco a poco' : '',
      gradual.qualifier ?? '',
      gradual.words ? (gradual.form === 'cresc' ? 'cresc.' : 'dim.') : sign,
    ]
      .filter(Boolean)
      .join(' ')
    const between = said === sign ? '' : ' '
    return `${text}${text && between}${said}${gradual.words ? level && ' ' : ''}${level}`
  }, '')
}
