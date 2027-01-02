import { elementIn, elementsIn } from '../../../lib/elements'
import { pageTextOf, TEXT_PARTS, textFamily, type StyleLayers } from '@piano/music/notation'
import '../score.css'

const TEXT = 'text, tspan'
const NAME = /"([^"]+)"|'([^']+)'|([^,"'\s][^,"']*)/g

const familiesOf = (family: string): string[] =>
  [...family.matchAll(NAME)].map((name) => (name[1] ?? name[2] ?? name[3] ?? '').trim())

function scaleText(text: Element, scale: number): void {
  for (const sized of [text, ...text.querySelectorAll('[font-size]')]) {
    const size = Number.parseFloat(sized.getAttribute('font-size') ?? '')
    if (Number.isFinite(size)) sized.setAttribute('font-size', `${Math.floor(size * scale)}px`)
  }
}

function fitHeads(svg: SVGSVGElement, width: number): void {
  for (const head of elementsIn(svg, 'g.pgHead tspan.rend', SVGTSpanElement)) {
    const own = head.getBoundingClientRect().width / (head.getScreenCTM()?.a ?? 1)
    if (own > width) scaleText(head, width / own)
  }
}

const CHORD_GAP = 90
const LEAST_CHORD = 0.65

function keepChordsApart(svg: SVGSVGElement): void {
  const gap = CHORD_GAP * (elementIn(svg, 'g.system', SVGGElement)?.getScreenCTM()?.a ?? 0)
  for (const system of svg.querySelectorAll('g.system')) {
    const chords = [...system.querySelectorAll('g.harm > text')]
      .map((text) => ({ text, box: text.getBoundingClientRect() }))
      .toSorted((a, b) => a.box.left - b.box.left)
    chords.forEach(({ text, box }, at) => {
      const next = chords
        .slice(at + 1)
        .find((each) => each.box.top < box.bottom && each.box.bottom > box.top)
      if (!next) return
      const room = next.box.left - box.left - gap
      if (room < box.width) scaleText(text, Math.max(LEAST_CHORD, room / box.width))
    })
  }
}

export async function setPageText(
  svg: SVGSVGElement,
  { styles = [], width }: { readonly styles?: StyleLayers | undefined; readonly width: number },
): Promise<void> {
  const text = pageTextOf(styles)
  const page = document.createElement('div')
  page.dataset['slot'] = 'score-page'
  page.style.cssText = 'position:absolute;visibility:hidden;contain:strict'
  for (const part of TEXT_PARTS) page.style.setProperty(`--${part}-font`, textFamily(text, part))
  const score = document.createElement('div')
  score.dataset['slot'] = 'score'
  page.append(score)
  score.append(svg)
  document.body.append(page)
  const looks = elementsIn(svg, TEXT, SVGElement).map((element) => {
    const { fontFamily, fontWeight } = getComputedStyle(element)
    return { element, fontFamily, fontWeight }
  })
  svg.getBoundingClientRect()
  await document.fonts.ready
  fitHeads(svg, width)
  keepChordsApart(svg)
  page.remove()
  for (const { element, fontFamily, fontWeight } of looks) {
    element.style.fontFamily = fontFamily
    element.style.fontWeight = fontWeight
  }
}

const base64 = async (file: Blob): Promise<string> =>
  new Promise((done, failed) => {
    const reader = new FileReader()
    reader.onload = () => done(String(reader.result))
    reader.onerror = () => failed(new Error('The font could not be read'))
    reader.readAsDataURL(file)
  })

const embedded = new Map<string, Promise<string>>()

async function embed(rule: CSSFontFaceRule): Promise<string> {
  const url = /url\("?([^")]+)"?\)/.exec(rule.style.getPropertyValue('src'))?.[1]
  if (url === undefined) return ''
  const file = await fetch(new URL(url, rule.parentStyleSheet?.href ?? document.baseURI))
  if (!file.ok) throw new Error(`The font ${url} could not be loaded`)
  return rule.cssText.replace(/src:[^;]+;/, `src: url("${await base64(await file.blob())}");`)
}

function rulesOf(sheet: CSSStyleSheet): readonly CSSRule[] {
  try {
    return [...sheet.cssRules]
  } catch {
    return []
  }
}

const fontRules = (): CSSFontFaceRule[] =>
  [...document.styleSheets].flatMap((sheet) =>
    rulesOf(sheet).filter((rule) => rule instanceof CSSFontFaceRule),
  )

const HEX = 16

function covers(rule: CSSFontFaceRule, letters: ReadonlySet<number>): boolean {
  const ranges = rule.style.getPropertyValue('unicode-range')
  if (ranges === '') return true
  return ranges.split(',').some((range) => {
    const [from = '', to = from] = range.trim().replace(/^U\+/i, '').split('-')
    const first = Number.parseInt(from.replaceAll('?', '0'), HEX)
    const last = Number.parseInt(to.replaceAll('?', 'F'), HEX)
    return [...letters].some((letter) => letter >= first && letter <= last)
  })
}

export async function pageFontFaces(svg: SVGSVGElement): Promise<string> {
  const used = new Map<string, Set<number>>()
  for (const element of elementsIn(svg, TEXT, SVGElement))
    for (const family of familiesOf(element.style.fontFamily)) {
      const letters = used.get(family) ?? new Set()
      for (const letter of element.textContent) letters.add(letter.codePointAt(0) ?? 0)
      used.set(family, letters)
    }
  const faces = fontRules().filter((rule) => {
    const [family = ''] = familiesOf(rule.style.getPropertyValue('font-family'))
    const letters = used.get(family)
    return letters !== undefined && covers(rule, letters)
  })
  const css = await Promise.all(
    faces.map((rule) => {
      const known = embedded.get(rule.cssText) ?? embed(rule)
      embedded.set(rule.cssText, known)
      known.catch(() => embedded.delete(rule.cssText))
      return known
    }),
  )
  return css.join('\n')
}
