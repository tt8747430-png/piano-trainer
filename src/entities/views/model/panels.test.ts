import { describe, expect, it } from 'vitest'
import { notesStepAside } from './panels'

const narrow = {
  wide: false,
  railMode: undefined,
  panel: undefined,
  notations: false,
  properties: false,
}

describe('the note panel on a narrow screen', () => {
  it.each([
    ['stays when it is the only panel', {}, false],
    ['makes way for the notation panel', { notations: true }, true],
    ['makes way for Properties beside the score', { properties: true }, true],
    ['makes way for a panel of the rail', { panel: 'layout' }, true],
    [
      'stays beside a rail panel that floats',
      { panel: 'layout', railMode: 'float' as const },
      false,
    ],
    ['stays while the rail is closed', { panel: 'none' }, false],
    [
      'stays on a wide screen',
      { wide: true, notations: true, panel: 'layout', properties: true },
      false,
    ],
  ])('%s', (_, change, aside) => {
    expect(notesStepAside({ ...narrow, ...change })).toBe(aside)
  })
})
