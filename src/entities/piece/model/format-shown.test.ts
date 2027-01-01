import { expect, it } from 'vitest'
import { formatShown, layoutOf } from './song-layouts'
import type { LayoutRef } from './song-layouts'

const LAYOUTS = { score: { noteSpacing: 1.2 } }

it.each<LayoutRef>(['score', 'part:piano', 'staff:treble'])(
  'draws %s in the editor in the format it has in the Player and in print',
  (ref) => {
    expect(formatShown(LAYOUTS, ref)).toEqual(layoutOf({ layouts: LAYOUTS }, ref).format)
  },
)
