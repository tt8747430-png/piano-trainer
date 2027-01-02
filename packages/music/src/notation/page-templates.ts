import templateRows from './data/page-templates.json'
import { isRecord, oneOf } from './saved'
import {
  DEFAULT_TEXT,
  isParagraphId,
  paragraphLook,
  type StyleLayers,
  type TextLook,
} from './text-styles'

export const FRAME_TOKENS = [
  'flowTitle',
  'flowSubtitle',
  'composer',
  'lyricist',
  'arranger',
  'copyright',
  'page',
] as const
type FrameToken = (typeof FRAME_TOKENS)[number]

export const FRAME_KINDS = ['music', 'text', 'staves'] as const
type FrameKind = (typeof FRAME_KINDS)[number]

export const TEMPLATE_KINDS = ['first', 'default', 'custom'] as const
type TemplateKind = (typeof TEMPLATE_KINDS)[number]

const BOX_SIDES = ['left', 'right', 'top', 'bottom', 'width', 'height'] as const
type BoxSide = (typeof BOX_SIDES)[number]
type FrameBox = Readonly<Partial<Record<BoxSide, number>>>
export const BOX_MM = { min: 0, max: 400 } as const
export const FRAME_ALIGNS = ['left', 'centre', 'right'] as const
type FrameAlign = (typeof FRAME_ALIGNS)[number]
export const BLANK_STAVES = { min: 1, max: 24 } as const

export interface PageFrame {
  readonly id: string
  readonly kind: FrameKind
  readonly box: FrameBox
  readonly text?: string
  readonly style?: string
  readonly align?: FrameAlign
  readonly count?: number
  readonly grand?: boolean
}

export interface PageTemplate {
  readonly id: string
  readonly kind: TemplateKind
  readonly name?: string
  readonly frames: readonly PageFrame[]
}

interface PageOverride {
  readonly template: string
}

export interface LayoutPages {
  readonly templates?: readonly PageTemplate[]
  readonly overrides?: Readonly<Record<string, PageOverride>>
}

const FIRST_TEMPLATE = 'first' as const
export const DEFAULT_TEMPLATE = 'default' as const
const TITLE_TEMPLATE = 'title' as const
const BLANK_TEMPLATE = 'blank' as const
const TEXT_TEMPLATE = 'text' as const
const STAVES_TEMPLATE = 'staves' as const

const BUILT_IN_TEMPLATE_IDS = [
  FIRST_TEMPLATE,
  DEFAULT_TEMPLATE,
  TITLE_TEMPLATE,
  BLANK_TEMPLATE,
  TEXT_TEMPLATE,
  STAVES_TEMPLATE,
] as const
type BuiltInTemplateId = (typeof BUILT_IN_TEMPLATE_IDS)[number]
export const isBuiltInTemplate = (id: string): id is BuiltInTemplateId =>
  BUILT_IN_TEMPLATE_IDS.some((each) => each === id)

const ID = /^[a-z][a-z0-9-]{0,23}$/
export const isTemplateId = (value: unknown): value is string =>
  typeof value === 'string' && ID.test(value)
export const TEMPLATE_NAME_MOST = 60
export const FRAME_TEXT_MOST = 5000
export const FRAMES_MOST = 16
export const TEMPLATES_MOST = 16
export const PAGES_MOST = 999

function savedBox(saved: unknown): FrameBox | undefined {
  if (!isRecord(saved)) return undefined
  const box: Partial<Record<BoxSide, number>> = {}
  for (const side of BOX_SIDES) {
    const value = saved[side]
    if (typeof value === 'number' && value >= BOX_MM.min && value <= BOX_MM.max) box[side] = value
  }
  return box
}

const isStaffCount = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= BLANK_STAVES.min &&
  value <= BLANK_STAVES.max

function savedFrame(saved: unknown): PageFrame | undefined {
  if (!isRecord(saved) || !isTemplateId(saved.id)) return undefined
  const kind = oneOf(FRAME_KINDS, saved.kind)
  const box = savedBox(saved.box)
  if (!kind || !box) return undefined
  const align = oneOf(FRAME_ALIGNS, saved.align)
  const text =
    kind === 'text' && typeof saved.text === 'string' && saved.text.length <= FRAME_TEXT_MOST
      ? saved.text
      : undefined
  return {
    id: saved.id,
    kind,
    box,
    ...(text === undefined ? {} : { text }),
    ...(kind === 'text' && isParagraphId(saved.style) ? { style: saved.style } : {}),
    ...(kind === 'text' && align ? { align } : {}),
    ...(kind === 'staves' && isStaffCount(saved.count) ? { count: saved.count } : {}),
    ...(kind === 'staves' && saved.grand === true ? { grand: true } : {}),
  }
}

function savedTemplate(saved: unknown): PageTemplate | undefined {
  if (!isRecord(saved) || !isTemplateId(saved.id) || !Array.isArray(saved.frames)) return undefined
  const kind = oneOf(TEMPLATE_KINDS, saved.kind)
  if (!kind) return undefined
  const seen = new Set<string>()
  const frames = saved.frames
    .slice(0, FRAMES_MOST)
    .flatMap((each) => savedFrame(each) ?? [])
    .filter((frame) => !seen.has(frame.id) && Boolean(seen.add(frame.id)))
  const name =
    typeof saved.name === 'string' && saved.name.trim() !== ''
      ? saved.name.slice(0, TEMPLATE_NAME_MOST)
      : undefined
  return { id: saved.id, kind, ...(name === undefined ? {} : { name }), frames }
}

const isPageNumber = (key: string): boolean => {
  const page = Number(key)
  return Number.isInteger(page) && page >= 1 && page <= PAGES_MOST && String(page) === key
}

export function savedLayoutPages(saved: unknown): LayoutPages | undefined {
  if (!isRecord(saved)) return undefined
  const seen = new Set<string>()
  const templates = (Array.isArray(saved.templates) ? saved.templates : [])
    .slice(0, TEMPLATES_MOST)
    .flatMap((each) => savedTemplate(each) ?? [])
    .filter((template) => !seen.has(template.id) && Boolean(seen.add(template.id)))
  const known = new Set<string>([...BUILT_IN_TEMPLATE_IDS, ...seen])
  const overrides: Record<string, PageOverride> = {}
  if (isRecord(saved.overrides))
    for (const [page, override] of Object.entries(saved.overrides))
      if (isPageNumber(page) && isRecord(override) && isTemplateId(override.template))
        if (known.has(override.template)) overrides[page] = { template: override.template }
  const kept = {
    ...(templates.length > 0 ? { templates } : {}),
    ...(Object.keys(overrides).length > 0 ? { overrides } : {}),
  }
  return Object.keys(kept).length > 0 ? kept : undefined
}

function builtInTemplate(id: BuiltInTemplateId): PageTemplate {
  const template = savedTemplate(templateRows.find((row) => row.id === id))
  if (!template) throw new RangeError(`Page template ${id} is not in the built-in ones`)
  return template
}

const BUILT_IN_TEMPLATES: readonly PageTemplate[] = BUILT_IN_TEMPLATE_IDS.map(builtInTemplate)

export const knownTemplates = (pages: LayoutPages | undefined): readonly PageTemplate[] => [
  ...BUILT_IN_TEMPLATES.map(
    (built) => pages?.templates?.find((own) => own.id === built.id) ?? built,
  ),
  ...(pages?.templates ?? []).filter((own) => !isBuiltInTemplate(own.id)),
]

export function templateById(pages: LayoutPages | undefined, id: string): PageTemplate {
  const known = knownTemplates(pages)
  return (
    known.find((each) => each.id === id) ??
    known.find((each) => each.id === DEFAULT_TEMPLATE) ??
    builtInTemplate(DEFAULT_TEMPLATE)
  )
}

export const ownTemplateOf = (page: number): string =>
  page === 1 ? FIRST_TEMPLATE : DEFAULT_TEMPLATE

export const templateIdOf = (pages: LayoutPages | undefined, page: number): string =>
  pages?.overrides?.[String(page)]?.template ?? ownTemplateOf(page)

export const pageTemplateOf = (pages: LayoutPages | undefined, page: number): PageTemplate =>
  templateById(pages, templateIdOf(pages, page))

export const holdsMusic = (template: PageTemplate): boolean =>
  template.frames.some((frame) => frame.kind === 'music')

export function withOverride(
  pages: LayoutPages | undefined,
  page: number,
  template: string,
): LayoutPages | undefined {
  const { [String(page)]: _was, ...others } = pages?.overrides ?? {}
  const overrides =
    template === ownTemplateOf(page) ? others : { ...others, [String(page)]: { template } }
  return withOverrides(pages, overrides)
}

const withOverrides = (
  pages: LayoutPages | undefined,
  overrides: Readonly<Record<string, PageOverride>>,
): LayoutPages | undefined => {
  const { overrides: _old, ...rest } = pages ?? {}
  const next = { ...rest, ...(Object.keys(overrides).length > 0 ? { overrides } : {}) }
  return Object.keys(next).length > 0 ? next : undefined
}

const movedFrom = (pages: LayoutPages | undefined, from: number, by: 1 | -1) =>
  Object.fromEntries(
    Object.entries(pages?.overrides ?? {}).flatMap(([key, override]) => {
      const page = Number(key) < from ? Number(key) : Number(key) + by
      return page <= PAGES_MOST && override.template !== ownTemplateOf(page)
        ? [[String(page), override]]
        : []
    }),
  )

export function withInsertedPage(
  pages: LayoutPages | undefined,
  page: number,
): LayoutPages | undefined {
  const opening: Readonly<Record<string, PageOverride>> =
    page === 1 ? { 2: { template: templateIdOf(pages, 1) } } : {}
  return withOverrides(pages, {
    ...movedFrom(pages, page, 1),
    ...opening,
    [String(page)]: { template: BLANK_TEMPLATE },
  })
}

export function withoutInsertedPage(
  pages: LayoutPages | undefined,
  page: number,
): LayoutPages | undefined {
  const { [String(page)]: _gone, ...others } = pages?.overrides ?? {}
  return withOverrides(pages, movedFrom({ overrides: others }, page, -1))
}

export const isInsertedPage = (pages: LayoutPages | undefined, page: number): boolean =>
  pages?.overrides?.[String(page)] !== undefined && !holdsMusic(pageTemplateOf(pages, page))

const ADDED = 'added-'
const isAddedFrame = (frame: PageFrame): boolean => frame.id.startsWith(ADDED)

export const editableFrames = (template: PageTemplate): readonly PageFrame[] =>
  holdsMusic(template) ? template.frames.filter(isAddedFrame) : template.frames

function freeId(prefix: string, taken: readonly { readonly id: string }[]): string {
  const ids = new Set(taken.map((each) => each.id))
  let number = 1
  while (ids.has(`${prefix}${number}`)) number += 1
  return `${prefix}${number}`
}

const UNDER_WORDS = 60
const NEW_FRAMES = {
  text: { box: { left: 0, right: 0, top: 12 }, text: '', style: DEFAULT_TEXT },
  staves: { box: { left: 0, right: 0, top: 12, bottom: 12 }, count: 8 },
} as const
export type AddedFrameKind = keyof typeof NEW_FRAMES

export const withAddedFrame = (template: PageTemplate, kind: AddedFrameKind): PageTemplate => ({
  ...template,
  frames: [
    ...template.frames,
    {
      id: freeId(ADDED, template.frames),
      kind,
      ...NEW_FRAMES[kind],
      ...(kind === 'text' && holdsMusic(template) ? { box: { left: 0, right: 0, bottom: 0 } } : {}),
      ...(kind === 'staves' && template.frames.some((frame) => frame.kind === 'text')
        ? { box: { ...NEW_FRAMES.staves.box, top: UNDER_WORDS } }
        : {}),
    },
  ],
})

export const withFrame = (template: PageTemplate, frame: PageFrame): PageTemplate => ({
  ...template,
  frames: template.frames.map((each) => (each.id === frame.id ? frame : each)),
})

export type FrameEdge = 'top' | 'bottom'

export interface FrameMove {
  readonly across: number
  readonly down: number
  readonly edge?: FrameEdge | undefined
}

interface DrawnFrame {
  readonly height: number
  readonly align: TextLook['align']
}

interface FrameArea {
  readonly width: number
  readonly height: number
}

export type FrameMoved = (
  page: number,
  frame: string,
  move: FrameMove,
  drawn: DrawnFrame,
  area: FrameArea,
) => void

const LEAST_STAVES_MM = 10
const toHalf = (mm: number): number => Math.round(mm * 2) / 2
const within = (value: number, most: number): number => toHalf(Math.max(0, Math.min(most, value)))

function movedStaves(
  { top = 0, bottom = 0, ...across }: FrameBox,
  { down, edge }: FrameMove,
  height: number,
): FrameBox {
  if (edge === 'top')
    return { ...across, top: within(top + down, height - bottom - LEAST_STAVES_MM), bottom }
  if (edge === 'bottom')
    return { ...across, top, bottom: within(bottom - down, height - top - LEAST_STAVES_MM) }
  const by = Math.max(-top, Math.min(bottom, toHalf(down)))
  return { ...across, top: top + by, bottom: bottom - by }
}

export function movedFrame(
  frame: PageFrame,
  move: FrameMove,
  area: FrameArea,
  drawn: DrawnFrame,
): PageFrame {
  if (frame.kind === 'staves') return { ...frame, box: movedStaves(frame.box, move, area.height) }
  const { top: head, bottom: foot = 0, ...across } = frame.box
  const free = Math.max(0, area.height - drawn.height)
  const top = within((head ?? free - foot) + move.down, free)
  const box = top > free / 2 ? { ...across, bottom: toHalf(free - top) } : { ...across, top }
  const steps = Math.round(move.across / (area.width / 2))
  if (steps === 0) return { ...frame, box }
  const from = FRAME_ALIGNS.findIndex((each) => each === drawn.align)
  const to = Math.max(0, Math.min(FRAME_ALIGNS.length - 1, Math.max(0, from) + steps))
  return { ...frame, box, align: FRAME_ALIGNS[to] ?? 'left' }
}

export const withoutFrame = (template: PageTemplate, id: string): PageTemplate => ({
  ...template,
  frames: template.frames.filter((each) => each.id !== id),
})

export function withTemplate(pages: LayoutPages | undefined, template: PageTemplate): LayoutPages {
  const own = pages?.templates ?? []
  return {
    ...pages,
    templates: own.some((each) => each.id === template.id)
      ? own.map((each) => (each.id === template.id ? template : each))
      : [...own, template],
  }
}

export const copiedTemplate = (
  pages: LayoutPages | undefined,
  from: PageTemplate,
  name: string,
): PageTemplate => ({
  id: freeId('template-', pages?.templates ?? []),
  kind: 'custom',
  name,
  frames: from.frames,
})

export const isChangedTemplate = (pages: LayoutPages | undefined, id: string): boolean =>
  pages?.templates?.some((each) => each.id === id) === true

export function withoutTemplate(
  pages: LayoutPages | undefined,
  id: string,
): LayoutPages | undefined {
  const { templates = [], ...rest } = pages ?? {}
  const kept = templates.filter((each) => each.id !== id)
  const next = { ...rest, ...(kept.length > 0 ? { templates: kept } : {}) }
  if (isBuiltInTemplate(id)) return withOverrides(next, next.overrides ?? {})
  const music = holdsMusic(templateById(pages, id))
  return withOverrides(
    next,
    Object.fromEntries(
      Object.entries(next.overrides ?? {}).flatMap(([page, override]) => {
        if (override.template !== id) return [[page, override]]
        return music ? [] : [[page, { template: BLANK_TEMPLATE }]]
      }),
    ),
  )
}

export interface BlankStaves {
  readonly id: string
  readonly top: number
  readonly height: number
  readonly lines: string
  readonly thickness: number
  readonly braces: string
}

const STAFF_LINES = 5
const BRACE = { width: 2.4, clear: 0.6 } as const

export function bracePath(
  { x, width }: { readonly x: number; readonly width: number },
  { top, height }: { readonly top: number; readonly height: number },
): string {
  const at = (across: number, down: number) => `${x + (across - 1) * width} ${top + down * height}`
  return [
    `M${at(1, 0)}`,
    `C${at(-0.2, 0.14)} ${at(0.8, 0.4)} ${at(0, 0.5)}`,
    `C${at(0.8, 0.6)} ${at(-0.2, 0.86)} ${at(1, 1)}`,
    `C${at(0.4, 0.86)} ${at(1.5, 0.6)} ${at(0, 0.5)}`,
    `C${at(1.5, 0.4)} ${at(0.4, 0.14)} ${at(1, 0)}Z`,
  ].join('')
}

const LINE_SPACES = 0.13
const LEAST_GAP_STAVES = 0.75

export function blankStaves(
  template: PageTemplate,
  area: { readonly width: number; readonly height: number; readonly staff: number },
): BlankStaves[] {
  const space = area.staff / (STAFF_LINES - 1)
  return template.frames.flatMap(({ id, kind, box, count = BLANK_STAVES.min, grand = false }) => {
    if (kind !== 'staves') return []
    const top = box.top ?? 0
    const room = area.height - top - (box.bottom ?? 0)
    const least = area.staff * (1 + LEAST_GAP_STAVES)
    const wanted = grand ? count * 2 : count
    const fitting = Math.min(wanted, Math.floor((room - area.staff) / least) + 1)
    const staves = grand ? fitting - (fitting % 2) : fitting
    if (staves < 1) return []
    const step = staves === 1 ? 0 : (room - area.staff) / (staves - 1)
    const tops = Array.from({ length: staves }, (_, at) => top + at * step)
    const rows = tops.flatMap((y) =>
      Array.from({ length: STAFF_LINES }, (_, line) => `M0 ${y + line * space}H${area.width}`),
    )
    const pairs = grand ? tops.filter((_, at) => at % 2 === 0) : []
    const height = step + area.staff
    const joins = pairs.map((y) => `M0 ${y}v${height}`)
    const braces = pairs
      .map((y) => bracePath({ x: -BRACE.clear, width: BRACE.width }, { top: y, height }))
      .join('')
    return [
      {
        id,
        top,
        height: room,
        lines: [...rows, ...joins].join(''),
        thickness: LINE_SPACES * space,
        braces,
      },
    ]
  })
}

export interface FrameFacts {
  readonly flowTitle: string
  readonly flowSubtitle: readonly string[]
  readonly composer: readonly string[]
  readonly lyricist: readonly string[]
  readonly arranger: readonly string[]
  readonly copyright?: string | undefined
}

export const PAGE_TOKEN = '{@page@}'
const TOKEN = /\{@([A-Za-z]+)@\}/g

const isFrameToken = (name: string | undefined): name is FrameToken =>
  FRAME_TOKENS.some((token) => token === name)

function tokenText(token: FrameToken, facts: FrameFacts): string {
  switch (token) {
    case 'flowTitle':
      return facts.flowTitle
    case 'flowSubtitle':
    case 'composer':
    case 'lyricist':
    case 'arranger':
      return facts[token].join('\n')
    case 'copyright':
      return facts.copyright ?? ''
    case 'page':
      return PAGE_TOKEN
  }
}

const FRAME_PLACES = ['head', 'foot'] as const
export type FramePlace = (typeof FRAME_PLACES)[number]

export interface FrameText {
  readonly id: string
  readonly place: FramePlace
  readonly align: TextLook['align']
  readonly row: number
  readonly look: TextLook
  readonly lines: readonly string[]
  readonly added: boolean
}

const rowOf = (box: FrameBox): number => box.top ?? box.bottom ?? 0

const placeOf = (box: FrameBox): FramePlace =>
  box.top === undefined && box.bottom !== undefined ? 'foot' : 'head'

export function frameAlign(
  { box, align }: Pick<PageFrame, 'box' | 'align'>,
  look: TextLook,
): TextLook['align'] {
  if (align) return align
  if (box.left !== undefined && box.right === undefined) return 'left'
  if (box.right !== undefined && box.left === undefined) return 'right'
  return look.align
}

function filledLines(text: string, facts: FrameFacts): readonly string[] {
  const lines = text.split('\n').flatMap((line) => {
    if (line.trim() === '') return ['']
    return line
      .replace(TOKEN, (written, name: string) =>
        isFrameToken(name) ? tokenText(name, facts) : written,
      )
      .split('\n')
      .map((each) => each.trim())
      .filter((each) => each !== '')
  })
  const isSaid = (line: string) => line !== ''
  const first = lines.findIndex(isSaid)
  return first < 0 ? [] : lines.slice(first, lines.findLastIndex(isSaid) + 1)
}

export function frameTexts(
  template: PageTemplate,
  facts: FrameFacts,
  layers: StyleLayers,
): FrameText[] {
  return template.frames
    .filter((frame) => frame.kind === 'text')
    .toSorted(
      (a, b) =>
        FRAME_PLACES.indexOf(placeOf(a.box)) - FRAME_PLACES.indexOf(placeOf(b.box)) ||
        rowOf(a.box) - rowOf(b.box),
    )
    .flatMap((frame) => {
      const lines = filledLines(frame.text ?? '', facts)
      if (lines.length === 0) return []
      const look = paragraphLook(frame.style, layers)
      return [
        {
          id: frame.id,
          place: placeOf(frame.box),
          align: frameAlign(frame, look),
          row: rowOf(frame.box),
          look,
          lines,
          added: isAddedFrame(frame),
        },
      ]
    })
}

export const pageNumbered = (line: string, page: number): string =>
  line.replaceAll(PAGE_TOKEN, String(page))

const TITLE_TOKENS = ['flowTitle', 'flowSubtitle', 'composer', 'lyricist', 'arranger']

const isTitleFrame = (frame: PageFrame): boolean =>
  !isAddedFrame(frame) &&
  TITLE_TOKENS.some((token) => frame.text?.includes(`{@${token}@}`) === true)

export const holdsTitles = (template: PageTemplate): boolean => template.frames.some(isTitleFrame)

export const titlesOverMusic = (template: PageTemplate): PageTemplate => ({
  ...template,
  frames: template.frames.filter((frame) => frame.kind === 'music' || isTitleFrame(frame)),
})

export function titledPageTemplate(pages: LayoutPages | undefined, page: number): PageTemplate {
  const template = pageTemplateOf(pages, page)
  if (!holdsMusic(template) || holdsTitles(template)) return template
  const titles = templateById(pages, FIRST_TEMPLATE).frames.filter(isTitleFrame)
  return { ...template, frames: [...titles, ...template.frames] }
}

export const withoutTitles = (template: PageTemplate): PageTemplate => ({
  ...template,
  frames: template.frames.filter((frame) => !isTitleFrame(frame)),
})

export interface LaidPage<T> {
  readonly number: number
  readonly template: PageTemplate
  readonly items: readonly T[]
}

export function laidPages<T>(
  dealt: readonly (readonly T[])[],
  pages: LayoutPages | undefined,
  firstPage = 1,
): LaidPage<T>[] {
  const laid: LaidPage<T>[] = []
  let at = 0
  while (
    (at < dealt.length || isInsertedPage(pages, firstPage + laid.length)) &&
    laid.length < PAGES_MOST
  ) {
    const number = firstPage + laid.length
    const template = pageTemplateOf(pages, number)
    const music = holdsMusic(template)
    laid.push({ number, template, items: music ? (dealt[at] ?? []) : [] })
    if (music) at += 1
  }
  return laid
}
