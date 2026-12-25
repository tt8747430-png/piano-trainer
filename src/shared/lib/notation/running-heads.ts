import { escapeXml } from './escape'
import { PAGE_TOKEN, type FramePlace, type FrameText } from './page-templates'
import { paragraphLook, type StyleLayers, type TextAlign } from './text-styles'

export interface PageHeads {
  readonly first: readonly FrameText[]
  readonly later: readonly FrameText[]
}

export const OUTSIDE_FRAME = '-outside'

const HALIGN: Readonly<Record<TextAlign, string>> = {
  left: 'left',
  centre: 'center',
  right: 'right',
  outside: 'right',
}
const ROWS = ['top', 'middle', 'bottom'] as const

const ROW_GAP = '<lb/><rend fontsize="40%">\u00a0</rend>'

const lineMei = (line: string): string =>
  line.split(PAGE_TOKEN).map(escapeXml).join('<num label="page">1</num>')

function rowsOf(texts: readonly FrameText[]): ReadonlyMap<string, string> {
  const tops = [...new Set(texts.map((text) => text.row))].toSorted((a, b) => a - b)
  return new Map(
    texts.map((text) => [
      text.id,
      ROWS[Math.min(tops.indexOf(text.row), ROWS.length - 1)] ?? 'top',
    ]),
  )
}

function running(
  texts: readonly FrameText[],
  place: FramePlace,
  func: 'first' | 'all',
  base: number,
): string {
  const own = texts.filter((text) => text.place === place)
  if (own.length === 0) return ''
  const rows = rowsOf(own)
  const rowCount = new Set(rows.values()).size
  const rends = own.map((text) => {
    const id = `pf-${func}-${text.id}${text.align === 'outside' ? OUTSIDE_FRAME : ''}`
    const size = Math.round((text.look.size / base) * 100)
    const valign = place === 'foot' ? 'bottom' : (rows.get(text.id) ?? 'top')
    const face = `${text.look.bold ? ' fontweight="bold"' : ''}${text.look.italic ? ' fontstyle="italic"' : ''}`
    const under = place === 'head' && rows.get(text.id) === 'top' && rowCount > 1 ? ROW_GAP : ''
    return `<rend xml:id="${id}" halign="${HALIGN[text.align]}" valign="${valign}" fontsize="${size}%"${face}>${text.lines.map(lineMei).join('<lb/>')}${under}</rend>`
  })
  const tag = place === 'head' ? 'pgHead' : 'pgFoot'
  return `<${tag} func="${func}">${rends.join('')}</${tag}>`
}

export function runningHeads(heads: PageHeads | undefined, layers: StyleLayers): string {
  if (!heads) return ''
  const base = paragraphLook('paragraph.lyrics', layers).size
  return [
    running(heads.first, 'head', 'first', base),
    running(heads.later, 'head', 'all', base),
    running(heads.first, 'foot', 'first', base),
    running(heads.later, 'foot', 'all', base),
  ].join('')
}
