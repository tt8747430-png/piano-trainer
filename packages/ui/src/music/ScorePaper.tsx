import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { SLOT_HOOK } from '../lib/dom-hooks'
import { SystemDividers, type Dividers } from './SystemDividers'
import { PAGE, PAGE_STRETCH, PANORAMA_MARGIN } from '../lib/sheet-views'
import { fontFamily, PAGE_TOKEN, pageNumbered, type FrameText } from '@piano/music/notation'

const A4_MM = 210
const PX_PER_MM = PAGE.width / A4_MM
const PX_PER_POINT = 96 / 72

function frameStyle(frame: FrameText, number: number): CSSProperties {
  const side = PAGE.margin
  const align = frame.align === 'outside' ? (number % 2 === 1 ? 'right' : 'left') : frame.align
  return {
    ...(frame.place === 'head'
      ? { top: side / 2 + frame.row * PX_PER_MM }
      : { bottom: side / 2 + frame.row * PX_PER_MM }),
    ...(align === 'left'
      ? { left: side }
      : align === 'right'
        ? { right: side, textAlign: 'right' }
        : { left: side, right: side, textAlign: 'center' }),
    fontFamily: fontFamily(frame.look.font),
    fontSize: frame.look.size * PX_PER_POINT,
    fontWeight: frame.look.bold ? 600 : undefined,
    fontStyle: frame.look.italic ? 'italic' : undefined,
  }
}

function PageFrameText({ frame, number }: { frame: FrameText; number: number }) {
  const counted = frame.lines.every((line) => line === PAGE_TOKEN)
  return (
    <p
      data-slot="page-frame"
      data-frame={frame.id}
      aria-hidden={counted}
      className={
        counted
          ? 'absolute m-0 leading-tight whitespace-pre-line text-muted-foreground tabular-nums'
          : 'absolute m-0 leading-tight whitespace-pre-line text-muted-foreground'
      }
      style={frameStyle(frame, number)}
    >
      {frame.lines.map((line) => pageNumbered(line, number)).join('\n')}
    </p>
  )
}

interface PageBlock {
  readonly key: string
  readonly content: ReactNode
  readonly system?: boolean
}

export function ScorePaper({
  number,
  label,
  filled,
  gap,
  blocks,
  frames = [],
  dividers,
  across = false,
}: {
  number: number
  label?: string | undefined
  filled: boolean
  gap: number
  blocks: readonly PageBlock[]
  frames?: readonly FrameText[] | undefined
  dividers?: Dividers | undefined
  across?: boolean
}) {
  return (
    <article
      aria-label={label}
      {...SLOT_HOOK.on('sheet-page')}
      className="relative flex w-max flex-col bg-card text-foreground ring-1 ring-border"
      style={
        across
          ? {
              minWidth: PAGE.width,
              padding: `${PANORAMA_MARGIN.top}px ${PANORAMA_MARGIN.side}px ${PANORAMA_MARGIN.bottom}px`,
            }
          : { width: PAGE.width, minHeight: PAGE.height, padding: PAGE.margin }
      }
    >
      {blocks.map((block, index) => (
        <Fragment key={block.key}>
          {index > 0 ? (
            <div
              aria-hidden
              data-slot="page-gap"
              className="relative"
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
      ))}
      {frames.map((frame) => (
        <PageFrameText key={frame.id} frame={frame} number={number} />
      ))}
    </article>
  )
}
