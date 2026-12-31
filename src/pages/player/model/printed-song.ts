import type {
  ChartPiece,
  LayoutFormat,
  NotationRules,
  PracticeChoice,
  SheetHeader,
  StaffName,
} from '@/entities/piece'
import type { SheetLayouts } from '@/widgets/score-view'
import type { Performance } from '@piano/music/arrangement'
import type { TextStyles } from '@piano/music/notation'

export interface PrintedSong {
  readonly title: string
  readonly performance: Performance
  readonly headings: readonly string[]
  readonly staves: readonly { readonly name?: StaffName }[]
  readonly piano: boolean
  readonly score?:
    | {
        readonly piece: ChartPiece
        readonly choiceOf: (movement: ChartPiece) => PracticeChoice
        readonly credits: SheetHeader | undefined
        readonly layouts: SheetLayouts
        readonly format: LayoutFormat | undefined
        readonly notation: NotationRules | undefined
        readonly styles: TextStyles | undefined
      }
    | undefined
}
