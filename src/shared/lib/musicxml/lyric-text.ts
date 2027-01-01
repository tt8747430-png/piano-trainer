import { ELISION, type Syllable } from '@piano/music'
import { syllableInLetters } from './signs-in-words'
import { childrenOf, text, textOf, type XmlElement } from './xml'

type Syllabic = 'single' | 'begin' | 'middle' | 'end'

export const syllabicOf = (open: boolean, hyphen: boolean): Syllabic =>
  open ? (hyphen ? 'middle' : 'end') : hyphen ? 'begin' : 'single'

export const lyricText = (lyric: XmlElement): string =>
  syllableInLetters(
    lyric.children
      .flatMap((child) => {
        if (typeof child === 'string') return []
        return child.name === 'text' ? [textOf(child)] : child.name === 'elision' ? [ELISION] : []
      })
      .join(''),
  )

export function lyricJoins(lyric: XmlElement): {
  readonly open: boolean
  readonly hyphen: boolean
} {
  const syllabics = childrenOf(lyric, 'syllabic').map(textOf)
  return {
    open: ['middle', 'end'].includes(syllabics[0] ?? ''),
    hyphen: ['begin', 'middle'].includes(syllabics.at(-1) ?? ''),
  }
}

export const isItalicLyric = (lyric: XmlElement): boolean =>
  childrenOf(lyric, 'text')[0]?.attrs['font-style'] === 'italic'

export const syllableXml = ({ text: words, hyphen, chorus }: Syllable, open: boolean): string =>
  words
    .split(ELISION)
    .map((part, at, parts) =>
      [
        at > 0 ? text('elision', ELISION) : '',
        text('syllabic', syllabicOf(at === 0 && open, at === parts.length - 1 && hyphen)),
        text('text', part, chorus ? { 'font-style': 'italic' } : {}),
      ].join(''),
    )
    .join('')
