import { describe, expect, it } from 'vitest'
import { readTypedDynamics, TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft } from '@/entities/piece'
import { createEditorStore } from './store'
import { dynamicCode, dynamicsRefused } from './typed-dynamics'

const NOTES = 'C5/1 D5/1 E5/1 F5/1 | G5/1 A5/1 B5/1 C6/1'

const scoreAt = (beat: number, to?: number, rh = NOTES) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      hands: { rh, lh: '- | -' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: beat * TICKS_PER_BEAT, layer: 'rh' })
  if (to !== undefined)
    store.dispatch({ type: 'place', tick: to * TICKS_PER_BEAT, layer: 'rh', extend: true })
  return store
}

const type = (store: ReturnType<typeof scoreAt>, text: string) =>
  store.dispatch({ type: 'dynamics', typed: text === '' ? null : readTypedDynamics(text) })

const written = (store: ReturnType<typeof scoreAt>) => {
  const { draft } = store.getState()
  return {
    notes: writeDraft(draft).hands?.rh,
    hairpins: draft.spans.flatMap((span) =>
      span.kind === 'hairpin'
        ? [
            `${span.from / TICKS_PER_BEAT}${span.form === 'cresc' ? '<' : '>'}${span.to / TICKS_PER_BEAT}`,
          ]
        : [],
    ),
  }
}

describe('dynamics typed over notes', () => {
  it('spreads a chain of any length over the chosen notes', () => {
    const store = scoreAt(0, 6)
    type(store, 'p<f>p<ff')
    expect(written(store)).toEqual({
      notes: 'C5/1[p] D5/1 E5/1[f] F5/1 | G5/1[p] A5/1 B5/1[ff] C6/1',
      hairpins: ['0<2', '2>4', '4<6'],
    })
  })

  it('goes on over the next notes, one each, when too few are chosen', () => {
    const store = scoreAt(2, 2)
    type(store, 'p<f>p')
    expect(written(store).hairpins).toEqual(['2<3', '3>4'])
  })

  it('refuses a chain that has no notes left to reach', () => {
    const chain = readTypedDynamics('p<f>p')
    expect(chain && dynamicsRefused(scoreAt(6, 6).getState(), chain)).toBe('fewNotes')
    expect(chain && dynamicsRefused(scoreAt(5, 5).getState(), chain)).toBeNull()
  })

  it.each([
    ['(f)', 'C5/1[dyned,f] '],
    ['sempre p', 'C5/1[dw:sempre,dynwf,p] '],
  ])('writes %s and shows it again', (text, first) => {
    const store = scoreAt(0)
    type(store, text)
    expect(written(store).notes).toBe(NOTES.replace('C5/1 ', first))
    expect(dynamicCode(store.getState())).toBe(text)
    type(store, 'f')
    expect(written(store).notes).toBe(NOTES.replace('C5/1 ', 'C5/1[f] '))
  })
})

describe('dynamics typed again', () => {
  const chained = () => {
    const store = scoreAt(0, 6)
    type(store, 'p<f>p')
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    return store
  }

  it('shows the whole chain, and keeps its places when a level changes', () => {
    const store = chained()
    expect(dynamicCode(store.getState())).toBe('p<f>p')
    type(store, 'mp<ff>p')
    expect(written(store)).toEqual({
      notes: 'C5/1[mp] D5/1 E5/1 F5/1[ff] | G5/1 A5/1 B5/1[p] C6/1',
      hairpins: ['0<3', '3>6'],
    })
  })

  it('takes away what is no longer there', () => {
    const store = chained()
    type(store, 'p<')
    expect(written(store)).toEqual({ notes: NOTES.replace('C5/1', 'C5/1[p]'), hairpins: ['0<3'] })
    type(store, '')
    expect(written(store)).toEqual({ notes: NOTES, hairpins: [] })
  })

  it('leaves the levels at a new hairpin as they were', () => {
    const store = scoreAt(0, 2, NOTES.replace('C5/1', 'C5/1[p]').replace('E5/1', 'E5/1[f]'))
    type(store, '<')
    expect(written(store).notes).toContain('C5/1[p] D5/1 E5/1[f]')
    expect(written(store).hairpins).toEqual(['0<2'])
  })
})

it('stays on a rest that is chosen', () => {
  const store = scoreAt(0, undefined, 'r/2 C5/2 | C5/4')
  type(store, 'p<f')
  expect(written(store)).toEqual({ notes: 'r/2[p] C5/2[f] | C5/4', hairpins: ['0<2'] })
})
