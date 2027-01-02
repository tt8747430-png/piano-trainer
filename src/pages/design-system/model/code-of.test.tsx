import { Piano } from '@/features/playback'
import { KeyDiagram, MusicPicker } from '@piano/ui/music'
import { Play } from 'lucide-react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import {
  ActionMenu,
  Dialog,
  Button,
  FavouriteButton,
  KeptField,
  Picker,
  PlayButton,
  SearchWindow,
  say,
  Stepper,
} from '@piano/ui'
import { MoveSheet } from '@/features/manage-items'
import { PlayerSettingsSheet } from '@/widgets/player-setup'
import { midi, note } from '@piano/music'
import { codeOf, written } from './code-of'

const nothing = () => undefined
const Drawn = (_: {
  size?: object
  marks?: readonly number[]
  children: ReactNode | (() => ReactNode)
}) => null
const HANDS = [
  { value: 'both', label: 'Both hands' },
  { value: 'left', label: 'Left hand' },
]
const MOVING = { songs: [], playlists: [] }

describe('the code shown under a component', () => {
  it.each([
    [
      'text inside',
      <Button tone="outline">Listen</Button>,
      ['<Button tone="outline">Listen</Button>'],
    ],
    ['a flag alone', <Button disabled>Listen</Button>, ['<Button disabled>Listen</Button>']],
    [
      'text on two lines',
      <Button title={'one\ntwo'}>Listen</Button>,
      ["<Button title={'one\\ntwo'}>Listen</Button>"],
    ],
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
      'what a function draws inside',
      <Drawn>{() => <Button>Listen</Button>}</Drawn>,
      ['<Component>', '  {() => <Button>Listen</Button>}', '</Component>'],
    ],
    [
      'an object without the fields that are not set',
      <Drawn size={{ width: 4, height: undefined }}>{null}</Drawn>,
      ['<Component size={{ width: 4 }} />'],
    ],
    ['an object with nothing in it', <Drawn size={{}}>{null}</Drawn>, ['<Component size={{}} />']],
    ['a list with nothing in it', <Drawn marks={[]}>{null}</Drawn>, ['<Component marks={[]} />']],
    [
      'notes side by side',
      <Drawn size={{ notes: [note('C'), note('E')] }}>{null}</Drawn>,
      ["<Component size={{ notes: [note('C'), note('E')] }} />"],
    ],
    [
      'a part inside an object, in brackets when it takes several lines',
      <Drawn
        size={{ content: <Picker label="Hands" options={HANDS} value="" onChange={nothing} /> }}
      >
        {null}
      </Drawn>,
      [
        '<Component',
        '  size={{',
        '    content: (',
        '      <Picker',
        '        label="Hands"',
        '        options={[',
        "          { value: 'both', label: 'Both hands' },",
        "          { value: 'left', label: 'Left hand' },",
        '        ]}',
        '        value={value}',
        '        onChange={setValue}',
        '      />',
        '    ),',
        '  }}',
        '/>',
      ],
    ],
    [
      'one part on its own, without a fragment around it',
      <>
        <Button>Listen</Button>
      </>,
      ['<Button>Listen</Button>'],
    ],
    [
      'what a search with no match shows',
      <SearchWindow
        open
        onOpenChange={nothing}
        title="Search"
        placeholder="Songs"
        groups={[]}
        empty={() => <p>Nothing</p>}
      />,
      [
        '<SearchWindow',
        '  open={open}',
        '  onOpenChange={setOpen}',
        '  title="Search"',
        '  placeholder="Songs"',
        '  groups={[]}',
        '  empty={() => <p>Nothing</p>}',
        '/>',
      ],
    ],
    [
      'an icon beside the text',
      <Button icon={Play}>Play</Button>,
      ['<Button icon={Play}>Play</Button>'],
    ],
  ])('prints %s', (_, element, lines) => {
    expect(codeOf(element).split('\n\n').at(-1)).toBe(lines.join('\n'))
  })
})

it('imports what it uses, once', () => {
  expect(codeOf(<Button>Play</Button>, <Button label="Play" icon={Play} />)).toBe(
    [
      "import { Play } from 'lucide-react'",
      "import { Button } from '@piano/ui'",
      '',
      '<Button>Play</Button>',
      '<Button label="Play" icon={Play} />',
    ].join('\n'),
  )
})

it('writes the marked and sounding keys of a keyboard', () => {
  const element = (
    <Piano
      range={{ from: midi(60), to: midi(72) }}
      marks={
        new Map([
          [midi(60), { tone: 'root' }],
          [midi(64), { tone: '3rd', text: 'E' }],
        ])
      }
      selected={new Set([midi(60), midi(64)])}
      onKeyPress={nothing}
    />
  )
  expect(codeOf(element).split('\n\n').at(-1)).toBe(
    [
      '<Piano',
      '  range={{ from: midi(60), to: midi(72) }}',
      '  marks={new Map([',
      "    [midi(60), { tone: 'root' }],",
      "    [midi(64), { tone: '3rd', text: 'E' }],",
      '  ])}',
      '  selected={new Set([60, 64].map(midi))}',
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

it.each([
  [<KeptField label="Title" value="Nocturne" maxLength={60} onKeep={nothing} />, 'value', 'onKeep'],
  [
    <PlayerSettingsSheet page="main" onPage={nothing}>
      <p>Count-in</p>
    </PlayerSettingsSheet>,
    'page',
    'onPage',
  ],
])('keeps in state what a part hands back (%#)', (element, prop, handler) => {
  const setter = `set${prop.charAt(0).toUpperCase()}${prop.slice(1)}`
  const code = codeOf(element)
  expect(code).toContain(`const [${prop}, ${setter}] = useState(`)
  expect(code).toContain(`${prop}={${prop}}`)
  expect(code).toContain(`${handler}={${setter}}`)
})

it.each([
  [
    <PlayButton label="Listen" playing={false} onPlay={nothing} />,
    'const [playing, setPlaying] = useState(false)',
    'playing={playing}\n  onPlay={() => setPlaying(!playing)}',
  ],
  [
    <FavouriteButton on={false} onToggle={nothing} />,
    'const [on, setOn] = useState(false)',
    '<FavouriteButton on={on} onToggle={() => setOn(!on)} />',
  ],
])('flips a state that is on or off', (element, state, line) => {
  const code = codeOf(element)
  expect(code).toContain(state)
  expect(code).toContain(line)
})

it('opens a sheet that is given what it is for', () => {
  const code = codeOf(
    <>
      <Button onClick={nothing}>Open</Button>
      <MoveSheet moving={MOVING} what="Song" onOpenChange={nothing} />
    </>,
  )
  expect(code).toContain('const [open, setOpen] = useState(false)')
  expect(code).toMatch(/moving=\{open \? \{[^?]+\} : null\}/)
  expect(code).toContain('onOpenChange={setOpen}')
})

it('opens a sheet from the button beside it', () => {
  const code = codeOf(
    <>
      <Button onClick={nothing}>Open</Button>
      <Dialog open={false} onOpenChange={nothing} title="Notes">
        <p>Notes</p>
      </Dialog>
    </>,
  )
  expect(code).toContain('const [open, setOpen] = useState(false)')
  expect(code).toContain('<Button onClick={() => setOpen(true)}>Open</Button>')
  expect(code).toContain('<Dialog open={open} onOpenChange={setOpen} title="Notes">')
})

it('writes an element whose options come from a call as that call', () => {
  const options = { label: 'Play', icon: Play }
  const element = written(
    <Button {...options} />,
    (print) => `<Button {...labelled(${print({ to: 'Play' })})} />`,
    Button,
  )
  expect(codeOf(element)).toBe(
    ["import { Button } from '@piano/ui'", '', "<Button {...labelled({ to: 'Play' })} />"].join(
      '\n',
    ),
  )
})

it('writes each option on its own line', () => {
  const options = [
    { value: 'both', label: 'Both hands' },
    { value: 'left', label: 'Left hand' },
  ]
  const code = codeOf(<Picker label="Hands" options={options} value="left" onChange={nothing} />)
  expect(code).toContain("const [value, setValue] = useState('left')")
  expect(code).toContain("\n    { value: 'both', label: 'Both hands' },\n")
  expect(code).toContain('  value={value}\n  onChange={setValue}\n')
})

it('writes a function inside a list as one that does nothing', () => {
  expect(
    codeOf(<ActionMenu actions={[{ key: 'edit', label: 'Edit', onSelect: nothing }]} />),
  ).toContain("<ActionMenu actions={[{ key: 'edit', label: 'Edit', onSelect: () => {} }]} />")
})

it('writes note numbers the way the app does', () => {
  const code = codeOf(<KeyDiagram keys={[60, 64].map(midi)} />)
  expect(code).toContain("import { midi } from '@piano/music'")
  expect(code).toContain('<KeyDiagram keys={[60, 64].map(midi)} />')
})

it('names the type of a kept value only where the value does not say it', () => {
  const code = codeOf(
    <MusicPicker picks="note" label="Root" value={note('C')} onChange={nothing} />,
  )
  expect(code).toContain("useState(note('C'))")
  expect(code).not.toContain('type WrittenTime')
})
