import { Play } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { FilterChips, RoundButton, Stepper } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { codeOf } from './code-of'

describe('the code shown under a component', () => {
  it.each([
    [
      'text inside',
      <Button variant="outline">Listen</Button>,
      '<Button variant="outline">Listen</Button>',
    ],
    ['a flag alone', <Button disabled>Listen</Button>, '<Button disabled>Listen</Button>'],
    [
      'an icon by its name',
      <RoundButton label="Play" icon={Play} />,
      '<RoundButton label="Play" icon={Play} />',
    ],
    [
      'numbers and handlers',
      <Stepper label="Bars" value={4} min={1} max={16} onChange={() => undefined} />,
      '<Stepper label="Bars" value={4} min={1} max={16} onChange={onChange} />',
    ],
    [
      'a component inside another',
      <Button>
        <Play aria-hidden />
        Play
      </Button>,
      '<Button>\n  <Play aria-hidden />\n  Play\n</Button>',
    ],
  ])('prints %s', (_, element, code) => {
    expect(codeOf(element)).toBe(code)
  })
})

it('writes a wrapper without a name and a function by its prop', () => {
  expect(
    codeOf(
      <>
        <FilterChips chips={[{ id: 'easy', name: 'Easy', off: () => undefined }]} />
      </>,
    ),
  ).toBe("<>\n  <FilterChips chips={[{ id: 'easy', name: 'Easy', off: off }]} />\n</>")
})
