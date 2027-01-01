import {
  formatOf,
  formatShown,
  fullLayout,
  type FullLayout,
  type LayoutFormat,
} from '@/entities/piece'
import type { EditorState } from './state'

type OpenLayout = Pick<EditorState, 'draft' | 'layoutRef'>

export const openFormat = ({ draft, layoutRef }: OpenLayout): LayoutFormat | undefined =>
  formatOf(draft.layouts, layoutRef)

export const openLook = ({ draft, layoutRef }: OpenLayout): FullLayout =>
  fullLayout(formatShown(draft.layouts, layoutRef))

export const hasFixedBars = (state: OpenLayout): boolean =>
  typeof openFormat(state)?.barsPerSystem === 'number'
