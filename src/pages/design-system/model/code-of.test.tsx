import { KeyDiagram, PianoKeyboard } from '@piano/ui/music'
import { Play } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { ActiveFilterChips, AdaptiveDialog, PickerList, IconButton, say, Stepper } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { midi } from '@piano/music'
import { codeOf, written } from './code-of'

const BUTTON = "import { Button } from '@piano/ui/primitives/button'"
const nothing = () => undefined

describe('the code shown under a component', () => {
  it.each([
    [
      'text inside',
      <Button variant="outline">Listen</Button>,
      ['<Button variant="outline">Listen</Button>'],
    ],
    ['a flag alone', <Button disabled>Listen</Button>, ['<Button disabled>Listen</Button>']],
    [
      'text that would break the markup',
      <Button>{'a < b'}</Button>,
      ["<Button>{'a < b'}</Button>"],
    ],
    [
      'a press that does nothing here',
      <Button onClick={nothing}>Listen</Button>,
      ['<Button onClick={() => {}}>Listen</Button>'],
    ],
    [
      'a press that says something',
      <Button onClick={written(() => undefined, "() => say('Saved')", say)}>Save</Button>,
      ["<Button onClick={() => say('Saved')}>Save</Button>"],
    ],
    [
      'an icon inside',
      <Button>
        <Play aria-hidden />
        Play
      </Button>,
      ['<Button>', '  <Play aria-hidden />', '  Play', '</Button>'],
    ],
  ])('prints %s', (_, element, lines) => {
    expect(codeOf(element).split('\n\n').at(-1)).toBe(lines.join('\n'))
  })
})

it('imports what it uses, once', () => {
  expect(codeOf(<Button>Play</Button>, <IconButton label="Play" icon={Play} />)).toBe(
    [
      "import { Play } from 'lucide-react'",
      "import { IconButton } from '@piano/ui'",
      BUTTON,
      '',
      '<Button>Play</Button>',
      '<IconButton label="Play" icon={Play} />',
    ].join('\n'),
  )
})

it('writes the marked and sounding keys of a keyboard', () => {
  const element = (
    <PianoKeyboard
      range={{ from: midi(60), to: midi(72) }}
      marks={
        new Map([
          [midi(60), { tone: 'root' }],
          [midi(64), { tone: '3rd', label: 'E' }],
        ])
      }
      lit={new Set([midi(60), midi(64)])}
      onKeyPress={nothing}
    />
  )
  expect(codeOf(element).split('\n\n').at(-1)).toBe(
    [
      '<PianoKeyboard',
      '  range={{ from: midi(60), to: midi(72) }}',
      '  marks={new Map([',
      "    [midi(60), { tone: 'root' }],",
      "    [midi(64), { tone: '3rd', label: 'E' }],",
      '  ])}',
      '  lit={new Set([60, 64].map(midi))}',
      '  onKeyPress={() => {}}',
      '/>',
    ].join('\n'),
  )
})

it('keeps a value that changes in state', () => {
  expect(codeOf(<Stepper label="Bars" value={4} min={1} max={16} onChange={nothing} />)).toBe(
    [
      "import { useState } from 'react'",
      "import { Stepper } from '@piano/ui'",
      '',
      'const [value, setValue] = useState(4)',
      '',
      '<Stepper label="Bars" value={value} min={1} max={16} onChange={setValue} />',
    ].join('\n'),
  )
})

it('opens a sheet from the button beside it', () => {
  const code = codeOf(
    <>
      <Button onClick={nothing}>Open</Button>
      <AdaptiveDialog open={false} onOpenChange={nothing} title="Notes">
        <p>Notes</p>
      </AdaptiveDialog>
    </>,
  )
  expect(code).toContain('const [open, setOpen] = useState(false)')
  expect(code).toContain('<Button onClick={() => setOpen(true)}>Open</Button>')
  expect(code).toContain('<AdaptiveDialog open={open} onOpenChange={setOpen} title="Notes">')
})

it('writes each item of a list on its own line and finds the chosen one', () => {
  const options = [
    { value: 'both', label: 'Both hands' },
    { value: 'left', label: 'Left hand' },
  ]
  const code = codeOf(
    <PickerList
      label="Hands"
      groups={[{ options }]}
      chosen={(value) => value === 'left'}
      onChoose={nothing}
    />,
  )
  expect(code).toContain("const [chosen, setChosen] = useState('left')")
  expect(code).toContain("\n        { value: 'both', label: 'Both hands' },\n")
  expect(code).toContain('  chosen={(value) => value === chosen}\n  onChoose={setChosen}\n')
})

it('writes a function inside a list as one that does nothing', () => {
  expect(
    codeOf(<ActiveFilterChips chips={[{ id: 'easy', name: 'Easy', off: nothing }]} />),
  ).toContain("<ActiveFilterChips chips={[{ id: 'easy', name: 'Easy', off: () => {} }]} />")
})

it('writes note numbers the way the app does', () => {
  const code = codeOf(<KeyDiagram keys={[60, 64].map(midi)} />)
  expect(code).toContain("import { midi } from '@piano/music'")
  expect(code).toContain('<KeyDiagram keys={[60, 64].map(midi)} />')
})
