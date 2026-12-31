import { expect, it } from 'vitest'
import { musicToSave, readDraft } from '@/entities/piece'
import { commandState } from './commands'
import { barsChosen } from './form-edits'
import { createEditorStore } from './store'

const PAGE = { recording: false, lasso: false }

const afterJoining = (last: number) => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C F G C C F', '{chorus} F C'],
    hands: {
      rh: 'C5/4 | D5/4 | E5/4 | F5/4 | G5/4 | A5/4 | B5/4 | C6/4',
      lh: 'r/4 | r/4 | r/4 | r/4 | r/4 | r/4 | r/4 | r/4',
    },
  })
  const store = createEditorStore(draft, () => undefined)
  store.dispatch({ type: 'selectAll' })
  store.setState({ selection: barsChosen(draft, last === 6 ? 5 : 0, last) })
  const { enabled, reason } = commandState('score/bar-join', store.getState(), PAGE)
  store.dispatch({ type: 'bars', edit: 'join' })
  const now = store.getState().draft
  return { joined: now !== draft, enabled, reason, saves: musicToSave(now) !== null }
}

it.each([
  ['two bars', 1, true, undefined],
  ['four bars, the longest a bar can be', 3, true, undefined],
  ['five bars', 4, false, 'reason.joinTooLong'],
  ['one bar', 0, false, 'reason.joinOneBar'],
  ['bars of two sections', 6, false, 'reason.joinSections'],
])('joins bars only into one the song can hold: %s', (_, last, joins, reason) => {
  const { reason: said, ...rest } = afterJoining(last)
  expect(rest).toEqual({ joined: joins, enabled: joins, saves: true })
  if (!joins) expect(said).toBe(reason)
})
