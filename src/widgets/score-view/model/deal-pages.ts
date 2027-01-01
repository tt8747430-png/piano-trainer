import type { SheetHeader } from '@/entities/piece'
import {
  blankStaves,
  editableFrames,
  laidPages,
  type LayoutPages,
  type Score,
  type StyleLayers,
} from '@piano/music/notation'
import { pageRoom, paginate, PX_PER_MM, type PageFormat } from '@piano/ui/lib'
import { endTextHeight, pageHeadRoom, type PrintedPage } from '@piano/ui/music'
import { headerFacts, pageFrames, titledPage } from './page-frames'

const JUSTIFY_FROM = 0.6

type PageItem<System> =
  | { readonly kind: 'title' }
  | { readonly kind: 'system'; readonly system: System }
  | { readonly kind: 'end'; readonly text: string }

interface PageBlock<System> {
  readonly titled: boolean
  readonly system: System | undefined
  readonly end: string | undefined
}

export interface PageFoot {
  readonly page: HTMLElement
  readonly used: number
}

export interface DealtPage<System> extends Omit<PrintedPage, 'blocks'> {
  readonly used: number
  readonly blocks: readonly PageBlock<System>[]
}

export const spaceBefore = (score: Score, { gap, space }: { gap: number; space: number }): number =>
  Math.max(-gap, (score.measures[0]?.systemRoom ?? 0) * space)

function blocksOf<System>(items: readonly PageItem<System>[], titled: boolean) {
  const music = items.filter((item) => item.kind !== 'title')
  return music.map((item, index): PageBlock<System> => ({
    titled: titled && index === 0,
    system: item.kind === 'system' ? item.system : undefined,
    end: item.kind === 'end' ? item.text : undefined,
  }))
}

export function dealPages<System extends { readonly score: Score }>({
  systems,
  heightOf,
  title,
  header,
  page,
  gap,
  pages,
  styles,
  staff,
  underTitle = 0,
  firstPage = 1,
  above,
}: {
  systems: readonly System[]
  heightOf: (system: System) => number
  title: string
  header: SheetHeader | undefined
  page: PageFormat
  gap: number
  pages: LayoutPages | undefined
  styles: StyleLayers
  staff: number
  underTitle?: number
  firstPage?: number | undefined
  above?: PageFoot | undefined
}): DealtPage<System>[] {
  const room = pageRoom(page)
  const items: PageItem<System>[] = [
    { kind: 'title' },
    ...systems.map((system) => ({ kind: 'system', system }) as const),
    ...(header?.endText ? [{ kind: 'end', text: header.endText } as const] : []),
  ]
  const spaceOf = (item: PageItem<System>) =>
    gap +
    (item.kind === 'system'
      ? heightOf(item.system) + spaceBefore(item.system.score, { gap, space: staff / 4 })
      : item.kind === 'end'
        ? endTextHeight(item.text, room.width)
        : pageHeadRoom(header) + underTitle)
  const dealt = paginate(
    items,
    spaceOf,
    room.height + gap,
    (item) => item.kind === 'title',
    (item) =>
      item.kind === 'system' &&
      item.system !== systems[0] &&
      item.system.score.measures[0]?.frameBreak === true,
    above?.used,
  )
  const under = above && dealt[0] && dealt[0].length > 0 ? above : undefined
  const laid = laidPages(
    above && !under ? dealt.slice(1) : dealt,
    pages,
    under ? firstPage - 1 : firstPage,
  )
  const opening = laid.findIndex(({ items }) => items.length > 0)
  const facts = headerFacts(title, header)
  const { margins } = page
  const frameArea = {
    width: (page.width - margins.left - margins.right) / PX_PER_MM,
    height: (page.height - (margins.top + margins.bottom) / 2) / PX_PER_MM,
    staff: staff / PX_PER_MM,
  }
  return laid.map((each, at) => {
    const joined = under !== undefined && at === 0
    const titled = at === opening && (firstPage > 1 || titledPage(each, true))
    const shown = each.items.filter((item) => item.kind !== 'title' || titled)
    const used = shown.reduce((sum, item) => sum + spaceOf(item), joined ? under.used : 0)
    return {
      number: each.number,
      used,
      under: joined ? under.page : undefined,
      filled: !joined && at < laid.length - 1 && used >= JUSTIFY_FROM * room.height,
      frames: pageFrames(each, titled, facts, styles),
      staves: blankStaves(each.template, frameArea),
      movable: editableFrames(each.template).map((frame) => frame.id),
      blocks: blocksOf(shown, titled),
    }
  })
}
