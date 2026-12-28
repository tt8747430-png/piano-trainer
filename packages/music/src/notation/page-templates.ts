import { isParagraphId, paragraphLook, type StyleLayers, type TextLook } from './text-styles'

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const FRAME_TOKENS = [
  'flowTitle',
  'projectTitle',
  'flowSubtitle',
  'composer',
  'lyricist',
  'arranger',
  'copyright',
  'layoutName',
  'page',
] as const
type FrameToken = (typeof FRAME_TOKENS)[number]

export const FRAME_KINDS = ['music', 'text'] as const
type FrameKind = (typeof FRAME_KINDS)[number]

export const TEMPLATE_KINDS = ['first', 'default', 'custom'] as const
type TemplateKind = (typeof TEMPLATE_KINDS)[number]

const BOX_SIDES = ['left', 'right', 'top', 'bottom', 'width', 'height'] as const
type BoxSide = (typeof BOX_SIDES)[number]
type FrameBox = Readonly<Partial<Record<BoxSide, number>>>
export const BOX_MM = { min: 0, max: 400 } as const

export interface PageFrame {
  readonly id: string
  readonly kind: FrameKind
  readonly box: FrameBox
  readonly text?: string
  readonly style?: string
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

const PT = 0.3528
const mm = (points: number) => Math.round(points * PT * 10) / 10

const titleFrame: PageFrame = {
  id: 'title',
  kind: 'text',
  box: { left: 0, right: 0, top: 0, height: mm(36) },
  text: '{@flowTitle@}',
  style: 'paragraph.title',
}
const subtitleFrame: PageFrame = {
  id: 'subtitle',
  kind: 'text',
  box: { left: 0, right: 0, top: mm(30), height: mm(24) },
  text: '{@flowSubtitle@}',
  style: 'paragraph.flowtitle',
}
const lyricistFrame: PageFrame = {
  id: 'lyricist',
  kind: 'text',
  box: { left: 0, top: mm(36), width: mm(255), height: mm(24) },
  text: '{@lyricist@}',
  style: 'paragraph.lyricist',
}
const composerFrame: PageFrame = {
  id: 'composer',
  kind: 'text',
  box: { right: 0, top: mm(36), width: mm(255), height: mm(24) },
  text: '{@composer@}\n{@arranger@}',
  style: 'paragraph.composer',
}
const copyrightFrame: PageFrame = {
  id: 'copyright',
  kind: 'text',
  box: { left: 0, right: 0, bottom: 0, height: mm(15) },
  text: '{@copyright@}',
  style: 'paragraph.copyright',
}
const musicFrame = (top: number, bottom: number): PageFrame => ({
  id: 'music',
  kind: 'music',
  box: { left: 0, right: 0, top: mm(top), bottom: mm(bottom) },
})

const DEFAULT_PAGE: PageTemplate = {
  id: DEFAULT_TEMPLATE,
  kind: 'default',
  frames: [
    {
      id: 'page',
      kind: 'text',
      box: { left: 0, right: 0, top: 0, height: mm(15) },
      text: '{@page@}',
      style: 'paragraph.pagenumber',
    },
    musicFrame(20, 0),
  ],
}

const BUILT_IN_TEMPLATES: readonly PageTemplate[] = [
  {
    id: FIRST_TEMPLATE,
    kind: 'first',
    frames: [
      titleFrame,
      subtitleFrame,
      lyricistFrame,
      composerFrame,
      copyrightFrame,
      musicFrame(60, 20),
    ],
  },
  DEFAULT_PAGE,
  {
    id: TITLE_TEMPLATE,
    kind: 'custom',
    frames: [
      { ...titleFrame, box: { left: 0, right: 0, top: mm(240), height: mm(48) } },
      { ...subtitleFrame, box: { left: 0, right: 0, top: mm(276), height: mm(24) } },
      { ...lyricistFrame, box: { left: 0, top: mm(300), width: mm(255), height: mm(36) } },
      { ...composerFrame, box: { right: 0, top: mm(300), width: mm(255), height: mm(36) } },
      copyrightFrame,
    ],
  },
  { id: BLANK_TEMPLATE, kind: 'custom', frames: [] },
]

const BUILT_IN_TEMPLATE_IDS = [
  FIRST_TEMPLATE,
  DEFAULT_TEMPLATE,
  TITLE_TEMPLATE,
  BLANK_TEMPLATE,
] as const
type BuiltInTemplateId = (typeof BUILT_IN_TEMPLATE_IDS)[number]
export const isBuiltInTemplate = (id: string): id is BuiltInTemplateId =>
  BUILT_IN_TEMPLATE_IDS.some((each) => each === id)

const ID = /^[a-z][a-z0-9-]{0,23}$/
export const isTemplateId = (value: unknown): value is string =>
  typeof value === 'string' && ID.test(value)
const NAME_MOST = 60
const TEXT_MOST = 500
const FRAMES_MOST = 16
const TEMPLATES_MOST = 16
export const PAGES_MOST = 999

const oneOf = <T extends string>(choices: readonly T[], value: unknown): T | undefined =>
  choices.find((choice) => choice === value)

function savedBox(saved: unknown): FrameBox | undefined {
  if (!isRecord(saved)) return undefined
  const box: Partial<Record<BoxSide, number>> = {}
  for (const side of BOX_SIDES) {
    const value = saved[side]
    if (typeof value === 'number' && value >= BOX_MM.min && value <= BOX_MM.max) box[side] = value
  }
  return box
}

function savedFrame(saved: unknown): PageFrame | undefined {
  if (!isRecord(saved) || !isTemplateId(saved.id)) return undefined
  const kind = oneOf(FRAME_KINDS, saved.kind)
  const box = savedBox(saved.box)
  if (!kind || !box) return undefined
  const text =
    kind === 'text' && typeof saved.text === 'string' && saved.text.length <= TEXT_MOST
      ? saved.text
      : undefined
  return {
    id: saved.id,
    kind,
    box,
    ...(text === undefined ? {} : { text }),
    ...(kind === 'text' && isParagraphId(saved.style) ? { style: saved.style } : {}),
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
      ? saved.name.slice(0, NAME_MOST)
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
    DEFAULT_PAGE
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

export interface FrameFacts {
  readonly flowTitle: string
  readonly flowSubtitle: readonly string[]
  readonly composer: readonly string[]
  readonly lyricist: readonly string[]
  readonly arranger: readonly string[]
  readonly copyright?: string | undefined
  readonly layoutName?: string | undefined
}

export const PAGE_TOKEN = '{@page@}'
const TOKEN = /\{@([A-Za-z]+)@\}/g

const isFrameToken = (name: string | undefined): name is FrameToken =>
  FRAME_TOKENS.some((token) => token === name)

function tokenText(token: FrameToken, facts: FrameFacts): string {
  switch (token) {
    case 'flowTitle':
    case 'projectTitle':
      return facts.flowTitle
    case 'flowSubtitle':
    case 'composer':
    case 'lyricist':
    case 'arranger':
      return facts[token].join('\n')
    case 'copyright':
      return facts.copyright ?? ''
    case 'layoutName':
      return facts.layoutName ?? ''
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
}

const rowOf = (box: FrameBox): number => box.top ?? box.bottom ?? 0

const placeOf = (box: FrameBox): FramePlace =>
  box.top === undefined && box.bottom !== undefined ? 'foot' : 'head'

function alignOf(box: FrameBox, look: TextLook): TextLook['align'] {
  if (box.left !== undefined && box.right === undefined) return 'left'
  if (box.right !== undefined && box.left === undefined) return 'right'
  return look.align
}

const DEFAULT_FRAME_STYLE = 'paragraph.defaulttext'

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
      const filled = (frame.text ?? '').replace(TOKEN, (written, name: string) =>
        isFrameToken(name) ? tokenText(name, facts) : written,
      )
      const lines = filled
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line !== '')
      if (lines.length === 0) return []
      const look = paragraphLook(frame.style ?? DEFAULT_FRAME_STYLE, layers)
      return [
        {
          id: frame.id,
          place: placeOf(frame.box),
          align: alignOf(frame.box, look),
          row: rowOf(frame.box),
          look,
          lines,
        },
      ]
    })
}

export const pageNumbered = (line: string, page: number): string =>
  line.replaceAll(PAGE_TOKEN, String(page))

const TITLE_TOKENS = [
  'flowTitle',
  'projectTitle',
  'flowSubtitle',
  'composer',
  'lyricist',
  'arranger',
]

const isTitleFrame = (frame: PageFrame): boolean =>
  TITLE_TOKENS.some((token) => frame.text?.includes(`{@${token}@}`) === true)

export const holdsTitles = (template: PageTemplate): boolean => template.frames.some(isTitleFrame)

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
): LaidPage<T>[] {
  const laid: LaidPage<T>[] = []
  let at = 0
  while (
    (at < dealt.length || isInsertedPage(pages, laid.length + 1)) &&
    laid.length < PAGES_MOST
  ) {
    const number = laid.length + 1
    const template = pageTemplateOf(pages, number)
    const music = holdsMusic(template)
    laid.push({ number, template, items: music ? (dealt[at] ?? []) : [] })
    if (music) at += 1
  }
  return laid
}
