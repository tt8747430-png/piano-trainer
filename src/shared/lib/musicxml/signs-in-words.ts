import { DYNAMICS, ELISION } from '@piano/music'
import { omit } from '../omit'
import { childOf, childrenOf, elementsOf, rawText, type XmlElement } from './xml'

const DYNAMIC_SIGNS: ReadonlyMap<string, string> = new Map([
  ['\uE520', 'p'],
  ['\uE521', 'm'],
  ['\uE522', 'f'],
  ['\uE523', 'r'],
  ['\uE524', 's'],
  ['\uE525', 'z'],
  ['\uE526', 'n'],
  ['\uE527', 'pppppp'],
  ['\uE528', 'ppppp'],
  ['\uE529', 'pppp'],
  ['\uE52A', 'ppp'],
  ['\uE52B', 'pp'],
  ['\uE52C', 'mp'],
  ['\uE52D', 'mf'],
  ['\uE52E', 'pf'],
  ['\uE52F', 'ff'],
  ['\uE530', 'fff'],
  ['\uE531', 'ffff'],
  ['\uE532', 'fffff'],
  ['\uE533', 'ffffff'],
  ['\uE534', 'fp'],
  ['\uE535', 'fz'],
  ['\uE536', 'sf'],
  ['\uE537', 'sfp'],
  ['\uE538', 'sfpp'],
  ['\uE539', 'sfz'],
  ['\uE53A', 'sfzp'],
  ['\uE53B', 'sffz'],
  ['\uE53C', 'rf'],
  ['\uE53D', 'rfz'],
  ['\u{1D18F}', 'p'],
  ['\u{1D190}', 'm'],
  ['\u{1D191}', 'f'],
])
const REPEAT_SIGNS: ReadonlyMap<string, 'segno' | 'coda'> = new Map([
  ['\uE047', 'segno'],
  ['\uE048', 'coda'],
  ['\u{1D10B}', 'segno'],
  ['\u{1D10C}', 'coda'],
])
const LETTER_SIGNS: ReadonlyMap<string, string> = new Map([
  ['\uE260', '♭'],
  ['\uE261', '♮'],
  ['\uE262', '♯'],
  ...DYNAMIC_SIGNS,
])

const SIGN_OF_SYMBOL: Readonly<Record<string, string>> = {
  segno: '\uE047',
  coda: '\uE048',
  dynamicPiano: '\uE520',
  dynamicMezzo: '\uE521',
  dynamicForte: '\uE522',
  dynamicRinforzando: '\uE523',
  dynamicSforzando: '\uE524',
  dynamicZ: '\uE525',
  dynamicNiente: '\uE526',
}

export const signOfSymbol = (symbol: string): string => SIGN_OF_SYMBOL[symbol] ?? ''

const SIGN = /[\uE000-\uF8FF\u{1D100}-\u{1D1FF}]/gu
const SIGN_RUNS = /([\uE520-\uE53D\u{1D18F}-\u{1D191}]+|[\uE047\uE048\u{1D10B}\u{1D10C}])/u

const inLetters = (words: string): string =>
  words.replace(SIGN, (sign) => LETTER_SIGNS.get(sign) ?? '')

export const syllableInLetters = (syllable: string): string =>
  inLetters(
    syllable.replace(/(?<=\p{L})[\uE000-\uF8FF](?=\p{L})/gu, (sign) =>
      LETTER_SIGNS.has(sign) ? sign : ELISION,
    ),
  )

const dynamicNamed = (run: string): string | undefined => {
  const level = [...run].map((sign) => DYNAMIC_SIGNS.get(sign) ?? '').join('')
  return DYNAMICS.find((name) => name === level)
}

function signsNamed(words: XmlElement, withRepeats: boolean): readonly XmlElement[] {
  return rawText(words)
    .split(SIGN_RUNS)
    .flatMap((run): XmlElement[] => {
      const dynamic = dynamicNamed(run)
      if (dynamic)
        return [
          {
            name: 'dynamics',
            attrs: omit(words.attrs, ['relative-x', 'relative-y']),
            children: [{ name: dynamic, attrs: {}, children: [] }],
          },
        ]
      const repeat = REPEAT_SIGNS.get(run)
      if (repeat) return withRepeats ? [{ ...words, name: repeat, children: [] }] : []
      const letters = inLetters(run)
      return letters ? [{ ...words, children: [letters] }] : []
    })
}

const namesTempo = (direction: XmlElement): boolean =>
  childOf(direction, 'sound')?.attrs.tempo !== undefined ||
  childrenOf(direction, 'direction-type').some((type) => childOf(type, 'metronome'))

export function withSignsNamed(
  root: XmlElement,
  isJump: (words: string, direction: XmlElement) => boolean,
): XmlElement {
  const inDirection = (direction: XmlElement): XmlElement => {
    const words = childrenOf(direction, 'direction-type').flatMap((type) =>
      childrenOf(type, 'words'),
    )
    const written = words.map(rawText).join('')
    const unread = namesTempo(direction) ? !SIGN_RUNS.test(written) : written.search(SIGN) < 0
    if (unread) return direction
    const withRepeats = !isJump(written.replace(SIGN, ''), direction)
    const typesOf = (type: XmlElement): readonly XmlElement[] => {
      const types: XmlElement[] = []
      for (const mark of elementsOf(type).flatMap((each) =>
        each.name === 'words' ? signsNamed(each, withRepeats) : [each],
      )) {
        const last = types.at(-1)
        if (last && mark.name === 'words' && childOf(last, 'words'))
          types.splice(-1, 1, { ...last, children: [...last.children, mark] })
        else types.push({ ...type, children: [mark] })
      }
      return types
    }
    const named = (element: XmlElement | string): readonly (XmlElement | string)[] =>
      typeof element !== 'string' && element.name === 'direction-type' && childOf(element, 'words')
        ? typesOf(element)
        : [element]
    return { ...direction, children: direction.children.flatMap(named) }
  }
  const walk = (element: XmlElement): XmlElement => {
    if (element.name === 'direction') return inDirection(element)
    if (element.name === 'note' || elementsOf(element).length === 0) return element
    return {
      ...element,
      children: element.children.map((child) => (typeof child === 'string' ? child : walk(child))),
    }
  }
  return walk(root)
}
