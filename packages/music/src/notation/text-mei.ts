import type { TextRun } from '@piano/music'
import { escapeXml } from './escape'
import {
  DEFAULT_TEXT,
  paragraphLook,
  runLook,
  textSegments,
  type StyleLayers,
  type TextAlign,
  type TextLook,
} from './text-styles'

export const HALIGN: Readonly<Record<TextAlign, string>> = {
  left: 'left',
  centre: 'center',
  right: 'right',
  outside: 'right',
}

export const faceAttrs = (look: TextLook): string =>
  `${look.bold ? ' fontweight="bold"' : ''}${look.italic ? ' fontstyle="italic"' : ''}`

const sizeAttr = (look: TextLook, base: TextLook): string =>
  look.size === base.size ? '' : ` fontsize="${Math.round((look.size / base.size) * 1000) / 10}%"`

const alignAttr = (look: TextLook): string =>
  look.align === 'left' ? '' : ` halign="${HALIGN[look.align]}"`

export const rendOf = (xml: string, attrs: string): string =>
  attrs ? `<rend${attrs}>${xml}</rend>` : xml

export const facedText = (text: string, look: TextLook): string =>
  rendOf(escapeXml(text), faceAttrs(look))

const lines = (text: string): string => text.split('\n').map(escapeXml).join('<lb/>')

const decorations = (look: TextLook, base: TextLook): string[] =>
  [
    look.underline && 'underline',
    look.strikethrough && 'strike',
    look.font !== base.font && `font-${look.font}`,
  ].filter((each): each is string => typeof each === 'string')

export interface StaffText {
  readonly text: string
  readonly textStyle?: string | undefined
  readonly textRuns?: readonly TextRun[] | undefined
}

interface StyledText {
  readonly xml: string
  readonly kinds: readonly string[]
  readonly border: boolean
}

const upright = (look: TextLook): string => (look.italic ? '' : ' fontstyle="normal"')

export function styledStaffText(item: StaffText, layers: StyleLayers, id: string): StyledText {
  const base = paragraphLook(DEFAULT_TEXT, layers)
  const look = paragraphLook(item.textStyle, layers)
  const segments = textSegments(item.text, item.textRuns)
  const looks = segments.map((segment) =>
    segment.style === undefined ? look : runLook(look, segment.style, layers),
  )
  const [only] = looks
  if (segments.length === 1 && only)
    return {
      xml: rendOf(
        lines(item.text),
        `${faceAttrs(only)}${upright(only)}${sizeAttr(only, base)}${alignAttr(only)}`,
      ),
      kinds: decorations(only, base),
      border: look.border,
    }
  const runs = segments
    .map((segment, at) => {
      const own = looks[at] ?? look
      const marks = decorations(own, base)
      const named = marks.length > 0 ? ` xml:id="${id}-run${at}-${marks.join('-')}"` : ''
      return rendOf(lines(segment.text), `${named}${faceAttrs(own)}${sizeAttr(own, base)}`)
    })
    .join('')
  return {
    xml: rendOf(runs, `${upright(look)}${alignAttr(look)}`),
    kinds: [],
    border: look.border,
  }
}
