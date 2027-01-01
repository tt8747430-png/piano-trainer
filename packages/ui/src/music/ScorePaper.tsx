import {
  Fragment,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { HiddenTitle } from './HiddenTitle'
import { SheetStatus } from './score/SheetStatus'
import { FrameGrip } from './FrameGrip'
import { PageCanvas } from './PageCanvas'
import { PageTurn } from './PageTurn'
import { usePinchSize, type PinchedSize } from './use-pinch-size'
import { SystemDividers, type Dividers } from './SystemDividers'
import { PAGE_STRETCH, PANORAMA_MARGIN, PX_PER_MM, type PageFormat } from '../lib/sheet-views'
import {
  fontFamily,
  PAGE_TOKEN,
  pageNumbered,
  type BlankStaves,
  type FrameMoved,
  type FrameText,
} from '@piano/music/notation'

const DESK_PX = 8
const MARGIN_PX = 16
export const SYSTEM_GAP = 16
export const PHONE_PAGE_INSET = 2 * (DESK_PX + MARGIN_PX)
export const PHONE_PAGE_MOST = 3

const PANORAMA_LEAST = 794
const PX_PER_POINT = 96 / 72

const textLines = ({ underline, strikethrough }: FrameText['look']): string | undefined =>
  [underline && 'underline', strikethrough && 'line-through'].filter(Boolean).join(' ') || undefined

function frameStyle(
  frame: FrameText,
  number: number,
  { width, margins: { top, bottom, left, right } }: PageFormat,
): CSSProperties {
  const align = frame.align === 'outside' ? (number % 2 === 1 ? 'right' : 'left') : frame.align
  return {
    maxWidth: width - left - right,
    ...(frame.place === 'head'
      ? { top: top / 2 + frame.row * PX_PER_MM }
      : { bottom: bottom / 2 + frame.row * PX_PER_MM }),
    ...(align === 'left'
      ? { left }
      : align === 'right'
        ? { right, textAlign: 'right' }
        : { left, right, textAlign: 'center' }),
    fontFamily: fontFamily(frame.look.font),
    fontSize: frame.look.size * PX_PER_POINT,
    fontWeight: frame.look.bold ? 600 : undefined,
    fontStyle: frame.look.italic ? 'italic' : undefined,
    textDecorationLine: textLines(frame.look),
  }
}

const frameArea = ({ width, height, margins }: PageFormat) => ({
  width: (width - margins.left - margins.right) / PX_PER_MM,
  height: (height - (margins.top + margins.bottom) / 2) / PX_PER_MM,
})

function PageFrameText({
  frame,
  number,
  page,
  onMoved,
}: {
  frame: FrameText
  number: number
  page: PageFormat
  onMoved?: FrameMoved | undefined
}) {
  const { t } = useTranslation('music')
  const words = frame.lines.map((line) => pageNumbered(line, number)).join('\n')
  const counted = frame.lines.every((line) => line === PAGE_TOKEN)
  if (onMoved) {
    const area = frameArea(page)
    return (
      <FrameGrip
        id={frame.id}
        label={t('sheet.frames.text', { words })}
        side={area.width / 2}
        style={frameStyle(frame, number, page)}
        onMove={(move, height) =>
          onMoved(number, frame.id, move, { height, align: frame.align }, area)
        }
      >
        {words}
      </FrameGrip>
    )
  }
  return (
    <p
      data-slot="page-frame"
      data-frame={frame.id}
      aria-hidden={counted}
      className={cn(
        'absolute m-0 leading-tight whitespace-pre-line',
        counted && 'text-muted-foreground tabular-nums',
      )}
      style={frameStyle(frame, number, page)}
    >
      {words}
    </p>
  )
}

function PageStaves({
  staves,
  page: { width, height, margins },
}: {
  staves: readonly BlankStaves[]
  page: PageFormat
}) {
  return (
    <svg
      data-slot="page-staves"
      aria-hidden
      viewBox={`0 0 ${width / PX_PER_MM} ${height / PX_PER_MM}`}
      width={width}
      height={height}
      className="pointer-events-none absolute inset-0"
    >
      <g transform={`translate(${margins.left / PX_PER_MM} ${margins.top / 2 / PX_PER_MM})`}>
        {staves.map(({ id, lines, thickness, braces }) => (
          <Fragment key={id}>
            <path d={lines} strokeWidth={thickness} className="fill-none stroke-current" />
            <path d={braces} className="fill-current" />
          </Fragment>
        ))}
      </g>
    </svg>
  )
}

interface PageBlock {
  readonly key: string
  readonly content: ReactNode
  readonly system?: boolean
}

export interface PrintedPage {
  readonly number: number
  readonly filled: boolean
  readonly blocks: readonly PageBlock[]
  readonly frames?: readonly FrameText[] | undefined
  readonly staves?: readonly BlankStaves[] | undefined
  readonly movable?: readonly string[] | undefined
  readonly under?: HTMLElement | undefined
}

interface Sheets {
  readonly page: PageFormat
  readonly pages: readonly PrintedPage[]
  readonly gap: number
  readonly dividers?: Dividers | undefined
  readonly onFrameMoved?: FrameMoved | undefined
}

interface OnDesk {
  readonly covered?: { readonly right?: number; readonly bottom?: number } | undefined
  readonly leastZoom?: number | undefined
}

interface Scrolled {
  readonly view: RefObject<HTMLElement | null>
  readonly children: ReactNode
}

type Paper =
  | ({ readonly form: 'printed'; readonly lastPage?: Ref<HTMLElement> | undefined } & Sheets)
  | ({ readonly form: 'pages'; readonly after?: ReactNode } & Sheets & OnDesk)
  | ({ readonly form: 'panorama'; readonly title?: string; readonly children: ReactNode } & OnDesk)
  | ({
      readonly form: 'phone'
      readonly foot?: string | undefined
      readonly pinched?: PinchedSize | undefined
      readonly className?: string
    } & Scrolled)
  | ({ readonly form: 'lines'; readonly loading?: boolean } & Scrolled)

type Of<Form extends Paper['form']> = Extract<Paper, { readonly form: Form }>

export function ScorePaper(paper: Paper) {
  return <SheetStatus>{paperOf(paper)}</SheetStatus>
}

function paperOf(paper: Paper) {
  switch (paper.form) {
    case 'printed':
      return <Pages {...paper} />
    case 'pages':
      return <PagesOnDesk {...paper} />
    case 'panorama':
      return <Panorama {...paper} />
    case 'phone':
      return <PhonePaper {...paper} />
    case 'lines':
      return <Lines {...paper} />
  }
}

function PagesOnDesk({ covered, leastZoom, after, ...sheets }: Of<'pages'>) {
  const { t } = useTranslation('music')
  return (
    <PageCanvas column={sheets.page.width} covered={covered} leastZoom={leastZoom}>
      <section aria-label={t('sheet.label')} className="flex flex-col items-center gap-8 p-6">
        <Pages {...sheets} />
        {after}
      </section>
    </PageCanvas>
  )
}

function Panorama({ title, covered, leastZoom, children }: Of<'panorama'>) {
  const { t } = useTranslation('music')
  return (
    <>
      {title ? <HiddenTitle title={title} /> : null}
      <PageCanvas covered={covered} leastZoom={leastZoom}>
        <section aria-label={t('sheet.label')}>
          <article
            aria-label={t('sheet.page', { n: 1, of: 1 })}
            {...SLOT_HOOK.on('sheet-page')}
            className={PAPER}
            style={{
              minWidth: PANORAMA_LEAST,
              padding: `${PANORAMA_MARGIN.top}px ${PANORAMA_MARGIN.side}px ${PANORAMA_MARGIN.bottom}px`,
            }}
          >
            {children}
          </article>
        </section>
      </PageCanvas>
    </>
  )
}

function PhonePaper({ view, foot, pinched, className, children }: Of<'phone'>) {
  const { t } = useTranslation('music')
  const desk = useRef<HTMLDivElement>(null)
  usePinchSize(view, desk, pinched)
  return (
    <section
      ref={view}
      aria-label={t('sheet.label')}
      {...SLOT_HOOK.on('score-scroller')}
      className={cn(
        'h-full overflow-x-clip overflow-y-auto overscroll-contain focus-visible:-outline-offset-3',
        className,
      )}
    >
      <PageTurn view={view}>
        <div
          ref={desk}
          data-slot="phone-desk"
          className="min-h-full bg-muted pt-1 pb-4"
          style={{ paddingInline: DESK_PX }}
        >
          <article
            aria-label={t('sheet.page', { n: 1, of: 1 })}
            {...SLOT_HOOK.on('sheet-page')}
            className="bg-card pt-6 pb-8 text-foreground"
            style={{ paddingInline: MARGIN_PX }}
          >
            <div className="flex flex-col" style={{ gap: SYSTEM_GAP }}>
              {children}
            </div>
            {foot ? (
              <p className="mt-6 text-center font-score text-xs text-muted-foreground">{foot}</p>
            ) : null}
          </article>
        </div>
      </PageTurn>
    </section>
  )
}

function Lines({ view, loading = false, children }: Of<'lines'>) {
  const { t } = useTranslation('music')
  return (
    <section
      ref={view}
      aria-label={t('sheet.label')}
      {...SLOT_HOOK.on('score-scroller')}
      className="-mr-4 -ml-3 flex h-full scroll-pb-(--float-room) flex-col overflow-x-hidden overflow-y-auto overscroll-contain pr-4 pl-3"
      style={{ gap: SYSTEM_GAP, minHeight: loading ? '100dvh' : undefined }}
    >
      <PageTurn view={view}>
        {children}
        <div
          aria-hidden
          className="h-[max(var(--float-room,0px),--spacing(1.5))] shrink-0"
          style={{ marginTop: -SYSTEM_GAP }}
        />
      </PageTurn>
    </section>
  )
}

const PAPER = 'relative flex w-max flex-col bg-card text-foreground ring-1 ring-border'

function StavesGrip({
  staves: { id, top, height },
  number,
  page,
  onMoved,
}: {
  staves: BlankStaves
  number: number
  page: PageFormat
  onMoved: FrameMoved
}) {
  const { t } = useTranslation('music')
  const { margins } = page
  return (
    <FrameGrip
      id={id}
      label={t('sheet.frames.staves')}
      edges={{ top: t('sheet.frames.stavesTop'), bottom: t('sheet.frames.stavesBottom') }}
      side={0}
      style={{
        left: margins.left,
        right: margins.right,
        top: margins.top / 2 + top * PX_PER_MM,
        bottom: page.height - margins.top / 2 - (top + height) * PX_PER_MM,
      }}
      onMove={(move) => onMoved(number, id, move, { height, align: 'left' }, frameArea(page))}
    />
  )
}

function PageBlocks({
  page: { filled, blocks, under },
  gap,
  dividers,
}: Pick<Sheets, 'gap' | 'dividers'> & { page: PrintedPage }) {
  return blocks.map((block, index) => (
    <Fragment key={block.key}>
      {index > 0 || under ? (
        <div
          aria-hidden
          data-slot="page-gap"
          className="pointer-events-none relative"
          style={{
            flexGrow: filled ? 1 : 0,
            flexShrink: 0,
            flexBasis: gap,
            maxHeight: gap + PAGE_STRETCH,
          }}
        >
          {dividers && block.system && blocks[index - 1]?.system ? (
            <SystemDividers {...dividers} />
          ) : null}
        </div>
      ) : null}
      {block.content}
    </Fragment>
  ))
}

function Pages({
  page,
  pages,
  gap,
  dividers,
  onFrameMoved,
  lastPage,
}: Sheets & { lastPage?: Ref<HTMLElement> | undefined }) {
  const { width, height, margins } = page
  const { t } = useTranslation('music')
  return pages.map((each, at) => {
    const { number, frames, staves, movable, under } = each
    if (under)
      return createPortal(<PageBlocks page={each} gap={gap} dividers={dividers} />, under, 'under')
    return (
      <article
        key={number}
        ref={at === pages.length - 1 ? lastPage : undefined}
        aria-label={t('sheet.page', { n: number, of: pages.length })}
        {...SLOT_HOOK.on('sheet-page')}
        className={PAPER}
        style={{
          width,
          minHeight: height,
          '--page-height': `${height}px`,
          padding: `${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px`,
        }}
      >
        <PageBlocks page={each} gap={gap} dividers={dividers} />
        {staves && staves.length > 0 ? <PageStaves staves={staves} page={page} /> : null}
        {onFrameMoved
          ? staves?.map((each) => (
              <StavesGrip
                key={each.id}
                staves={each}
                number={number}
                page={page}
                onMoved={onFrameMoved}
              />
            ))
          : null}
        {frames?.map((frame) => (
          <PageFrameText
            key={frame.id}
            frame={frame}
            number={number}
            page={page}
            onMoved={movable?.includes(frame.id) ? onFrameMoved : undefined}
          />
        ))}
      </article>
    )
  })
}
