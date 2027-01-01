import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { C_MAJOR, TICKS_PER_BEAT, type Tick } from '@piano/music'
import type { ScoreLayout } from '@piano/ui/score'
import '@/styles/index.css'
import { NOT_AT_CARET } from '../model/chosen'
import { BarTaps } from './BarTaps'

await allLocalesReady()

const PLACES = [0, 1, 2, 3].map((beat) => beat * TICKS_PER_BEAT)
const TREBLE = { top: 60, bottom: 100 }
const BAR = { ticks: 4 * TICKS_PER_BEAT, x: 0, width: 400 }
const layoutWith = (apart: number): ScoreLayout => ({
  width: 400,
  height: 200,
  staffTop: 60,
  staffBottom: 100,
  staves: { treble: TREBLE },
  measures: [{ startTick: 0, notes: 50, ...BAR }],
  onsets: PLACES.map((tick, beat) => ({ tick, x: 50 + beat * apart })),
})
const MUSIC = { ...tappedLine('C5@0'), notes: [] }
const nothing = () => undefined

function Bar({
  from,
  apart = 90,
  writes,
  onWrite,
}: {
  from: Tick
  apart?: number
  writes: boolean
  onWrite: (tick: Tick) => void
}) {
  const [caret, setCaret] = useState(from)
  return (
    <div style={{ position: 'fixed', inset: 0 }}>
      <BarTaps
        layout={layoutWith(apart)}
        system={{
          section: 0,
          system: 0,
          bars: [
            { index: 0, section: 0, system: 0, start: 0, bar: { ticks: BAR.ticks, chords: [] } },
          ],
          start: 0,
          labels: [],
          pickup: false,
          numbers: [1],
        }}
        music={MUSIC}
        written={[]}
        room={0}
        chordRow={null}
        chosen={{ ...NOT_AT_CARET, layer: 'rh', voice: 1, selection: null, marks: [] }}
        staff={{ staff: 'treble', ...TREBLE }}
        caret={{ tick: caret, onNote: false, writes }}
        gestures={{
          placesOf: () => PLACES,
          tapsOf: () => PLACES,
          keyAt: () => C_MAJOR,
          onPlace: setCaret,
          onReach: nothing,
          onDeselect: nothing,
          onWrite: (tick) => {
            onWrite(tick)
            setCaret(tick + TICKS_PER_BEAT)
          },
          onCopyTo: nothing,
        }}
        notes={{
          swapPlacesOf: () => [],
          onDrag: () => false,
          onLengthen: () => false,
          onSwap: () => false,
          onCross: nothing,
        }}
        onOpen={nothing}
      />
    </div>
  )
}

it.each([
  ['at the caret', 0, true, 90],
  ['at the caret, the next place close by', 0, true, 13],
  ['away from the caret', 2, true, 90],
  ['where clicks only move the caret', 2, false, 90],
])('writes one note for a double click %s', async (_, beat, writes, apart) => {
  const written: Tick[] = []
  await render(
    <Bar
      from={beat * TICKS_PER_BEAT}
      apart={apart}
      writes={writes}
      onWrite={(tick) => written.push(tick)}
    />,
  )
  await page.getByRole('button').dblClick({ position: { x: 57, y: 80 } })
  expect(written).toEqual([0])
})

it('writes a note for each click along the line', async () => {
  const written: Tick[] = []
  await render(<Bar from={0} writes onWrite={(tick) => written.push(tick)} />)
  await page.getByRole('button').click({ position: { x: 52, y: 80 } })
  await page.getByRole('button').click({ position: { x: 142, y: 80 } })
  expect(written).toEqual([0, TICKS_PER_BEAT])
})
