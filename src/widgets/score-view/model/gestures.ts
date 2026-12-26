import type { Ref } from 'react'
import { type Layer, type NoteLayer } from '@/entities/piece'
import type { Midi, CurveSide, Offset, StemSide, Tick } from '@/shared/lib/music'
import type { MoveTarget, StaffId } from '@/shared/lib/notation'
import type { SheetField } from '@/features/edit-score'

export interface SheetGestures {
  readonly onPlace: (tick: Tick, layer: Layer, extend: boolean, key?: Midi, grace?: boolean) => void
  readonly onReach: (tick: Tick) => void
  readonly onDeselect: () => void
  readonly placesOf: (layer: Layer) => readonly Tick[]
  readonly tapsOf: (layer: Layer) => readonly Tick[]
  readonly fieldAnchor?: Ref<HTMLDivElement> | undefined
  readonly onField?: ((field: SheetField, tick: Tick, layer: Layer) => void) | undefined
  readonly onWrite?: ((tick: Tick, layer: Layer, key: Midi) => void) | undefined
  readonly onDrag?: ((steps: number, joins: boolean) => void) | undefined
  readonly onLengthen?: ((steps: number, joins: boolean) => void) | undefined
  readonly onSpace?: ((spaces: number, joins: boolean) => void) | undefined
  readonly onChordMove?: ((from: Tick, to: Tick, joins: boolean) => boolean) | undefined
  readonly canChordPlace?: ((from: Tick, to: Tick) => boolean) | undefined
  readonly onChordPlace?:
    ((from: Tick, to: Tick, x: number, y: number, joins: boolean) => boolean) | undefined
  readonly onSyllableMove?:
    ((verse: number, from: Tick, to: Tick, joins: boolean) => boolean) | undefined
  readonly onClefMove?:
    ((staff: StaffId, from: number, to: number, joins: boolean) => boolean) | undefined
  readonly onEndingStretch?: ((bar: number, to: number, joins: boolean) => boolean) | undefined
  readonly onSectionMove?: ((section: number, to: number, joins: boolean) => boolean) | undefined
  readonly onBeam?: ((layer: NoteLayer, from: Tick, to: Tick | null) => void) | undefined
  readonly onEighths?: ((layer: NoteLayer, first: Tick, last: Tick) => void) | undefined
  readonly onArc?: ((layer: NoteLayer, from: Tick, to: Tick, tie: boolean) => void) | undefined
  readonly onAccidOff?: ((layer: NoteLayer, at: Tick, key: Midi) => void) | undefined
  readonly onSwap?: ((direction: -1 | 1, joins: boolean) => void) | undefined
  readonly onCross?: ((to: 'above' | 'below', joins: boolean) => void) | undefined
  readonly onLineEnd?: ((move: 'push' | 'pull', tick: Tick, end: Tick) => void) | undefined
  readonly onStem?: ((layer: NoteLayer, at: Tick, side: StemSide, last?: Tick) => void) | undefined
  readonly onStemLength?: ((layer: NoteLayer, at: Tick, by: number) => void) | undefined
  readonly onBeamEnd?:
    ((layer: NoteLayer, first: Tick, end: 'start' | 'end', by: number) => void) | undefined
  readonly onTupletSide?: ((layer: NoteLayer, at: Tick, side: CurveSide) => void) | undefined
  readonly onWedge?:
    ((layer: NoteLayer, from: Tick, to: Tick, wedge: 'cresc' | 'dim') => void) | undefined
  readonly onCopyTo?: ((tick: Tick, layer: NoteLayer) => void) | undefined
  readonly onItemMove?:
    ((target: MoveTarget, offset: Offset, joins: boolean) => boolean) | undefined
}
