import { checkPattern, type Pattern } from '@ui-sdk/core/testing'
import axe from 'axe-core'
import { Copy, Home, Library, Printer, Search, Settings, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { localeReady } from '@/shared/i18n'
import { printedNote, type SpelledNote } from '@piano/music'
import '@/styles/index.css'
import { ActionMenu } from '@piano/ui'
import { ActionSearch } from '@piano/ui'
import { BandModes, ModePanel, ModeScreen } from './music/Band'
import { Choice } from '@piano/ui'
import { OctaveGrid } from './music/pickers/OctaveGrid'
import { Rail, RailButton, RailPanel } from '@piano/ui'
import { Row } from '@piano/ui'
import { ToolKey } from '@piano/ui'
import { Toolbar, ToolbarItem } from '@piano/ui'
import { ConfirmDialog } from '@piano/ui'
import { Group } from '@piano/ui'
import { FormDialog } from '@piano/ui'
import { Listbox } from '@piano/ui'
import { NumberEntry } from '@piano/ui'
import { Checkbox } from '@piano/ui/primitives/checkbox'
import { Switch } from '@piano/ui/primitives/switch'
import { TooltipProvider } from '@piano/ui/primitives/tooltip'
import { Picker, PickerList } from '@piano/ui'
import { VolumeSlider } from './music/VolumeSlider'

await localeReady

const KEYS = [
  { value: 'c', label: 'C major' },
  { value: 'g', label: 'G major' },
  { value: 'd', label: 'D major' },
  { value: 'f', label: 'F major' },
] as const
type KeyName = (typeof KEYS)[number]['value']

function Chosen({
  children,
}: {
  children: (value: KeyName, set: (v: KeyName) => void) => ReactNode
}) {
  const [value, setValue] = useState<KeyName>('g')
  return <>{children(value, setValue)}</>
}

function Opener({
  name,
  children,
}: {
  name: string
  children: (open: boolean, set: (v: boolean) => void) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        {name}
      </button>
      {children(open, setOpen)}
    </>
  )
}

function SwitchRowCase() {
  const [on, setOn] = useState(true)
  return (
    <Group title="Playback">
      <Row as="switch" title="Count in" checked={on} onCheckedChange={setOn} />
    </Group>
  )
}

function CheckRowCase() {
  const [on, setOn] = useState(false)
  return (
    <Group title="Practice">
      <Row as="check" title="Loop" checked={on} onCheckedChange={setOn} />
    </Group>
  )
}

function FoldCase() {
  const [open, setOpen] = useState(true)
  return (
    <Group
      level="section"
      surface="bare"
      title="Levels"
      fold={{ open, toggle: () => setOpen((was) => !was) }}
    >
      <Row title="Beginner" detail="Foundations" opens onClick={() => {}} />
    </Group>
  )
}

function ManyKeys({ picker = false }: { picker?: boolean }) {
  const [value, setValue] = useState<KeyName[]>(['g'])
  return picker ? (
    <Picker<KeyName>
      multiple
      label="Keys"
      none="None"
      value={value}
      onChange={setValue}
      options={KEYS}
    />
  ) : (
    <Choice look="chips" multiple label="Keys" value={value} onChange={setValue} options={KEYS} />
  )
}

function Volume() {
  const [value, setValue] = useState(80)
  return <VolumeSlider label="Volume" setting="Piano" value={value} onChange={setValue} />
}

function Note() {
  const [value, setValue] = useState<SpelledNote>({ letter: 'C', accidental: 0 })
  return <OctaveGrid nameOf={printedNote} label="Root" split value={value} onChoose={setValue} />
}

function Places() {
  const [place, setPlace] = useState<'home' | 'library' | 'settings'>('home')
  const places = [
    ['home', 'Home', Home],
    ['library', 'Library', Library],
    ['settings', 'Settings', Settings],
  ] as const
  return (
    <Rail
      label="Places"
      value={place}
      panel={
        <RailPanel title={places.find(([key]) => key === place)?.[1]} onFold={() => {}}>
          <p>The panel</p>
        </RailPanel>
      }
    >
      {places.map(([key, label, icon]) => (
        <RailButton key={key} label={label} icon={icon} value={key} onClick={() => setPlace(key)} />
      ))}
    </Rail>
  )
}

function Modes({ waiting }: { waiting?: string }) {
  const [mode, setMode] = useState<'practice' | 'edit'>(waiting ? 'edit' : 'practice')
  return (
    <ModeScreen mode={mode}>
      <div className="flex bg-inverse p-3">
        <BandModes
          mode={mode}
          waiting={waiting}
          onPractice={() => setMode('practice')}
          onEdit={() => setMode('edit')}
        />
      </div>
      <ModePanel mode={mode}>
        <p>The score</p>
      </ModePanel>
    </ModeScreen>
  )
}

function Search_() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Find an action
      </button>
      <ActionSearch
        open={open}
        onOpenChange={setOpen}
        actions={[
          { id: 'copy', label: 'Copy', icon: Copy, run: () => {} },
          { id: 'print', label: 'Print', icon: Printer, run: () => {} },
          { id: 'search', label: 'Search the library', icon: Search, run: () => {} },
        ]}
      />
    </>
  )
}

interface Case {
  readonly name: string
  readonly pattern: Pattern
  readonly ui: ReactNode
  readonly root: (container: HTMLElement) => Promise<Element>
}

const byRole = (role: string) => async (container: HTMLElement) => {
  const found =
    container.querySelector(`[role="${role}"]`) ?? document.querySelector(`[role="${role}"]`)
  if (!found) throw new Error(`no ${role}`)
  return found
}

const opened = (name: string) => async (container: HTMLElement) => {
  const trigger = [...container.querySelectorAll('button')].find(
    (button) => button.getAttribute('aria-label') === name || button.textContent.includes(name),
  )
  if (!trigger) throw new Error(`no button ${name}`)
  await userEvent.click(trigger)
  await vi.waitFor(() => expect(document.activeElement).not.toBe(trigger))
  return trigger
}

const CASES: readonly Case[] = [
  {
    name: 'the action menu',
    pattern: 'menu',
    ui: (
      <ActionMenu
        label="Song actions"
        trigger="Song actions"
        actions={[
          { key: 'copy', label: 'Make a copy', onSelect: () => {} },
          { key: 'print', label: 'Print', onSelect: () => {} },
          { key: 'delete', label: 'Delete', icon: Trash2, destructive: true, onSelect: () => {} },
        ]}
      />
    ),
    root: opened('Song actions'),
  },
  {
    name: 'the picker',
    pattern: 'dialog',
    ui: (
      <Chosen>
        {(value, set) => <Picker label="Key" value={value} onChange={set} options={KEYS} />}
      </Chosen>
    ),
    root: async (container) => {
      await opened('Key')(container)
      return byRole('dialog')(container)
    },
  },
  {
    name: 'the picker’s list',
    pattern: 'listbox',
    ui: (
      <Chosen>
        {(value, set) => (
          <PickerList
            label="Key"
            groups={[
              { label: 'Sharps', options: KEYS.slice(0, 3) },
              { label: 'Flats', options: KEYS.slice(3) },
            ]}
            chosen={(each) => each === value}
            onChoose={set}
          />
        )}
      </Chosen>
    ),
    root: byRole('listbox'),
  },
  {
    name: 'the picker of many',
    pattern: 'listbox',
    ui: <ManyKeys picker />,
    root: async (container) => {
      await opened('Keys')(container)
      return byRole('listbox')(container)
    },
  },
  ...(['segmented', 'chips', 'tiles', 'cards', 'rows', 'icons'] as const).map((look): Case => ({
    name: `the choice as ${look}`,
    pattern: 'radio-group',
    ui: (
      <Chosen>
        {(value, set) => (
          <Choice
            look={look}
            label="Key"
            value={value}
            onChange={set}
            options={KEYS.map((key) => ({ ...key, icon: <Library aria-hidden /> }))}
          />
        )}
      </Chosen>
    ),
    root: byRole('radiogroup'),
  })),
  {
    name: 'the dense choice with one option disabled and why',
    pattern: 'radio-group',
    ui: (
      <Chosen>
        {(value, set) => (
          <Choice
            size="dense"
            label="Key"
            value={value}
            onChange={set}
            options={KEYS.map((key) =>
              key.value === 'f' ? { ...key, reason: 'Not in this piece' } : key,
            )}
          />
        )}
      </Chosen>
    ),
    root: byRole('radiogroup'),
  },
  {
    name: 'the choice as a field in a group',
    pattern: 'radio-group',
    ui: (
      <Group title="Practice">
        <Chosen>
          {(value, set) => (
            <Choice
              field="under"
              setting="practice.key"
              info="The key each round starts in."
              label="Key"
              value={value}
              onChange={set}
              options={KEYS}
            />
          )}
        </Chosen>
      </Group>
    ),
    root: byRole('radiogroup'),
  },
  {
    name: 'the listbox',
    pattern: 'listbox',
    ui: (
      <Chosen>
        {(value, set) => (
          <Listbox
            label="Key"
            groups={[
              {
                label: 'Sharps',
                options: KEYS.slice(0, 3).map((key) => ({
                  key: key.value,
                  selected: key.value === value,
                  content: key.label,
                  onChoose: () => set(key.value),
                })),
              },
              {
                label: 'Flats',
                options: KEYS.slice(3).map((key) => ({
                  key: key.value,
                  selected: key.value === value,
                  content: key.label,
                  onChoose: () => set(key.value),
                })),
              },
            ]}
          />
        )}
      </Chosen>
    ),
    root: byRole('listbox'),
  },
  {
    name: 'the confirm dialog',
    pattern: 'alertdialog',
    ui: (
      <Opener name="Delete">
        {(open, set) => (
          <ConfirmDialog
            open={open}
            onOpenChange={set}
            title="Delete this song?"
            body="It goes from every device."
            action="Delete"
            onConfirm={() => set(false)}
          />
        )}
      </Opener>
    ),
    root: async (container) => {
      await opened('Delete')(container)
      return byRole('alertdialog')(container)
    },
  },
  {
    name: 'the form dialog',
    pattern: 'dialog',
    ui: (
      <Opener name="Rename">
        {(open, set) => (
          <FormDialog
            open={open}
            onOpenChange={set}
            title="Rename"
            width={400}
            saveLabel="Save"
            onSave={() => set(false)}
          >
            <input aria-label="Name" defaultValue="Ode to joy" />
          </FormDialog>
        )}
      </Opener>
    ),
    root: async (container) => {
      await opened('Rename')(container)
      return byRole('dialog')(container)
    },
  },
  {
    name: 'the switch',
    pattern: 'switch',
    ui: <Switch aria-label="Count in" defaultChecked />,
    root: byRole('switch'),
  },
  {
    name: 'the switch row in a group',
    pattern: 'switch',
    ui: <SwitchRowCase />,
    root: byRole('switch'),
  },
  {
    name: 'the check row in a group',
    pattern: 'checkbox',
    ui: <CheckRowCase />,
    root: byRole('checkbox'),
  },
  {
    name: 'the folding group',
    pattern: 'disclosure',
    ui: <FoldCase />,
    root: async (container) => container.querySelector('section') ?? container,
  },
  {
    name: 'the checkbox',
    pattern: 'checkbox',
    ui: <Checkbox aria-label="Loop" />,
    root: byRole('checkbox'),
  },
  {
    name: 'the choice as rows in a group',
    pattern: 'radio-group',
    ui: (
      <Group title="Metronome">
        <Chosen>
          {(value, set) => (
            <Choice look="rows" label="Key" value={value} onChange={set} options={KEYS} />
          )}
        </Chosen>
      </Group>
    ),
    root: byRole('radiogroup'),
  },

  {
    name: 'the toolbar',
    pattern: 'toolbar',
    ui: (
      <Toolbar label="Edit">
        <ToolbarItem>
          <button type="button">Cut</button>
        </ToolbarItem>
        <ToolbarItem>
          <button type="button">Copy</button>
        </ToolbarItem>
        <ToolbarItem>
          <button type="button">Paste</button>
        </ToolbarItem>
      </Toolbar>
    ),
    root: byRole('toolbar'),
  },
  {
    name: 'the toolbar with a menu and a dropdown',
    pattern: 'toolbar',
    ui: (
      <Toolbar label="Song">
        <ToolKey label="Print">
          <Printer aria-hidden />
        </ToolKey>
        <ActionMenu
          label="Song actions"
          trigger="Song actions"
          actions={[
            { key: 'copy', label: 'Make a copy', onSelect: () => {} },
            { key: 'print', label: 'Print', onSelect: () => {} },
          ]}
        />
        <Chosen>
          {(value, set) => <Picker label="Key" value={value} onChange={set} options={KEYS} />}
        </Chosen>
      </Toolbar>
    ),
    root: byRole('toolbar'),
  },
  {
    name: 'the rail',
    pattern: 'tabs',
    ui: <Places />,
    root: byRole('tablist'),
  },
  {
    name: 'the mode tabs',
    pattern: 'tabs',
    ui: <Modes />,
    root: byRole('tablist'),
  },
  {
    name: 'the mode tabs with practice waiting',
    pattern: 'tabs',
    ui: <Modes waiting="Save the score first" />,
    root: byRole('tablist'),
  },
]

const HIDDEN_FOCUS_GUARD = '[data-base-ui-focus-guard]'

const WHOLE_PAGE_RULES = {
  region: { enabled: false },
  'landmark-one-main': { enabled: false },
  'page-has-heading-one': { enabled: false },
}

const POPUPS_CLOSING_A_FRAME_LATE: ReadonlySet<string> = new Set(['menu', 'dialog', 'alertdialog'])

describe('every widget of the kit', () => {
  for (const { name, pattern, ui, root } of CASES) {
    it(
      `${name} follows the ${pattern} pattern`,
      { retry: POPUPS_CLOSING_A_FRAME_LATE.has(pattern) ? 1 : 0 },
      async () => {
        const { container } = await render(ui)
        await checkPattern(await root(container), pattern)
      },
    )

    it(`${name} passes axe`, async () => {
      const { container } = await render(ui)
      await root(container)
      const { violations } = await axe.run(
        { include: [document.body], exclude: [[HIDDEN_FOCUS_GUARD]] },
        { rules: WHOLE_PAGE_RULES },
      )
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
      ).toEqual([])
    })
  }
})

describe('the mode tabs', () => {
  it('say why a mode waits, and keep it from being chosen', async () => {
    await render(<Modes waiting="Save the score first" />)
    const practice = page.getByRole('tab', { name: 'Practice' })
    await expect.element(practice).toHaveAttribute('aria-disabled', 'true')
    await expect.element(practice).toHaveAttribute('title', 'Save the score first')
    await practice.click({ force: true })
    await expect
      .element(page.getByRole('tab', { name: 'Edit' }))
      .toHaveAttribute('aria-selected', 'true')
  })
})

describe('the choice of many', () => {
  it('is a named group of toggles, each pressed or not, flipped by Space', async () => {
    await render(<ManyKeys />)
    await expect.element(page.getByRole('group', { name: 'Keys' })).toBeInTheDocument()
    const g = page.getByRole('button', { name: 'G major' })
    const d = page.getByRole('button', { name: 'D major' })
    await expect.element(g).toHaveAttribute('aria-pressed', 'true')
    await expect.element(d).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(d)
    await expect.element(d).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard(' ')
    await expect.element(d).toHaveAttribute('aria-pressed', 'false')
    await userEvent.tab({ shift: true })
    await expect.element(g).toHaveFocus()
  })

  it('passes axe', async () => {
    await render(<ManyKeys />)
    const { violations } = await axe.run({ include: [document.body] }, { rules: WHOLE_PAGE_RULES })
    expect(violations.map((v) => v.id)).toEqual([])
  })
})

describe('the picker', () => {
  it('names its trigger with the label and value, closes on a choice and gives focus back', async () => {
    await render(
      <Chosen>
        {(value, set) => <Picker label="Key" value={value} onChange={set} options={KEYS} />}
      </Chosen>,
    )
    const trigger = page.getByRole('button', { name: 'Key: G major' })
    await userEvent.click(trigger)
    await expect.element(page.getByRole('option', { name: 'G major' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: 'Key: D major' })).toHaveFocus()
  })
})

describe('the picker of many', () => {
  it('keeps its list open while options are turned on and off', async () => {
    await render(<ManyKeys picker />)
    await userEvent.click(page.getByRole('button', { name: /Keys/ }))
    const list = page.getByRole('listbox', { name: 'Keys' })
    await expect.element(list).toHaveAttribute('aria-multiselectable', 'true')
    await userEvent.click(page.getByRole('option', { name: 'D major' }))
    await expect
      .element(page.getByRole('option', { name: 'D major' }))
      .toHaveAttribute('aria-selected', 'true')
    await expect
      .element(page.getByRole('option', { name: 'G major' }))
      .toHaveAttribute('aria-selected', 'true')
  })
})

describe('the volume slider', () => {
  it('is named, says its value, and moves by arrows, Page keys, Home and End', async () => {
    await render(<Volume />)
    const slider = page.getByRole('slider', { name: 'Volume' })
    await expect.element(slider).toHaveAttribute('aria-valuetext', '80%')
    await userEvent.keyboard('{Tab}')
    await expect.element(slider).toHaveFocus()
    const steps = [
      ['ArrowRight', '85'],
      ['ArrowUp', '90'],
      ['ArrowLeft', '85'],
      ['ArrowDown', '80'],
      ['Home', '0'],
      ['End', '100'],
      ['PageDown', '90'],
      ['PageUp', '100'],
    ] as const
    for (const [key, value] of steps) {
      await userEvent.keyboard(`{${key}}`)
      await expect.element(slider).toHaveValue(value)
      await expect.element(slider).toHaveFocus()
    }
  })

  it('passes axe', async () => {
    await render(<Volume />)
    const { violations } = await axe.run(document.body, { rules: WHOLE_PAGE_RULES })
    expect(violations.map((v) => v.id)).toEqual([])
  })
})

describe('the octave grid', () => {
  it('moves focus by place, and chooses only on Enter or Space', async () => {
    const chosen: string[] = []
    await render(
      <OctaveGrid
        label="Root"
        split={false}
        nameOf={printedNote}
        value={{ letter: 'C', accidental: 0 }}
        onChoose={(note) => chosen.push(`${note.letter}${note.accidental}`)}
      />,
    )
    const note = (name: string) => page.getByRole('radio', { name, exact: true })
    await expect.element(page.getByRole('radiogroup', { name: 'Root' })).toBeInTheDocument()
    await userEvent.keyboard('{Tab}')
    await expect.element(note('C')).toHaveFocus()
    await expect.element(note('C')).toHaveAttribute('aria-checked', 'true')
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(note('D♭')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(note('F')).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect.element(note('B')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    await expect.element(note('C')).toHaveFocus()
    expect(chosen).toEqual([])
    await userEvent.keyboard('{ArrowRight}{Enter}')
    expect(chosen).toEqual(['D-1'])
  })

  it('passes axe', async () => {
    await render(<Note />)
    const { violations } = await axe.run(document.body, { rules: WHOLE_PAGE_RULES })
    expect(violations.map((v) => v.id)).toEqual([])
  })
})

describe('the action search', () => {
  it('filters as you type, moves with arrows, runs on Enter, and Escape gives focus back', async () => {
    await render(<Search_ />)
    const opener = page.getByRole('button', { name: 'Find an action' })
    await opener.click()
    const field = page.getByRole('combobox')
    await expect.element(field).toHaveFocus()
    await expect.element(field).toHaveAccessibleName()
    await userEvent.keyboard('pr')
    await expect.element(page.getByRole('option')).toHaveTextContent('Print')
    await userEvent.keyboard('{Backspace}{Backspace}{ArrowDown}')
    const active = field.element().getAttribute('aria-activedescendant')
    expect(document.getElementById(active ?? '')?.textContent).toContain('Print')
    await userEvent.keyboard('{Escape}')
    await expect.element(field).not.toBeInTheDocument()
    await expect.element(opener).toHaveFocus()
  })

  it('passes axe', async () => {
    await render(<Search_ />)
    await page.getByRole('button', { name: 'Find an action' }).click()
    const { violations } = await axe.run(
      { include: [document.body], exclude: [[HIDDEN_FOCUS_GUARD]] },
      { rules: WHOLE_PAGE_RULES },
    )
    expect(violations.map((v) => v.id)).toEqual([])
  })
})

function Tempo() {
  const [value, setValue] = useState(90)
  return (
    <NumberEntry
      label="Tempo"
      value={value}
      min={40}
      max={200}
      decrease="Slower"
      increase="Faster"
      onChange={setValue}
    />
  )
}

describe('the number entry', () => {
  it('steps by arrows, Shift for ten, Home and End, and takes a typed number on Enter', async () => {
    await render(<Tempo />)
    const field = page.getByRole('textbox', { name: 'Tempo' })
    await field.click()
    const steps = [
      ['{ArrowUp}', '91'],
      ['{ArrowDown}', '90'],
      ['{Shift>}{ArrowUp}{/Shift}', '100'],
      ['{Home}', '40'],
      ['{End}', '200'],
    ] as const
    for (const [keys, value] of steps) {
      await userEvent.keyboard(keys)
      await expect.element(field).toHaveValue(value)
    }
    await userEvent.fill(field, '128')
    await userEvent.keyboard('{Enter}')
    await expect.element(field).toHaveValue('128')
    await page.getByRole('button', { name: 'Slower' }).click()
    await expect.element(field).toHaveValue('127')
  })

  it('passes axe', async () => {
    await render(<Tempo />)
    const { violations } = await axe.run(document.body, { rules: WHOLE_PAGE_RULES })
    expect(violations.map((v) => v.id)).toEqual([])
  })
})

function Tools() {
  const [tool, setTool] = useState('Select')
  return (
    <>
      <button type="button">Before</button>
      <Toolbar label="Tools">
        {['Select', 'Pen', 'Eraser'].map((name) => (
          <ToolKey key={name} label={name} pressed={tool === name} onClick={() => setTool(name)}>
            <Search />
          </ToolKey>
        ))}
      </Toolbar>
      <button type="button">After</button>
    </>
  )
}

describe('the toolbar', () => {
  it('takes Tab in to the pressed key, also one pressed later', async () => {
    await render(<Tools />)
    await userEvent.click(page.getByRole('button', { name: 'Before' }))
    await userEvent.keyboard('{Tab}')
    await expect.element(page.getByRole('button', { name: 'Select' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect.element(page.getByRole('button', { name: 'Eraser' })).toHaveFocus()
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Tab}')
    await expect.element(page.getByRole('button', { name: 'Select' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{Enter}{Tab}')
    await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus()
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    await expect.element(page.getByRole('button', { name: 'Pen' })).toHaveFocus()
  })

  it('shows no name for a key that Tab passes on the way to the pressed key', async () => {
    await render(
      <TooltipProvider>
        <button type="button">Before</button>
        <Toolbar label="Tools">
          {['Select', 'Pen'].map((name) => (
            <ToolKey key={name} label={name} pressed={name === 'Pen'} onClick={() => {}}>
              <Search />
            </ToolKey>
          ))}
        </Toolbar>
        <button type="button">After</button>
      </TooltipProvider>,
    )
    const names = () =>
      [...document.querySelectorAll('[data-slot=tooltip-content]')].map((each) => each.textContent)
    await userEvent.click(page.getByRole('button', { name: 'Before' }))
    await userEvent.keyboard('{Tab}')
    await expect.element(page.getByRole('button', { name: 'Pen' })).toHaveFocus()
    await expect.poll(names).toEqual(['Pen'])
    await userEvent.keyboard('{Tab}')
    await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus()
    await expect.poll(names).toEqual([])
  })

  it('comes back from a menu to the key that opened it, not to the pressed key', async () => {
    await render(
      <Toolbar label="Score">
        <ToolKey label="Select" pressed onClick={() => {}}>
          <Search />
        </ToolKey>
        <ActionMenu
          label="Zoom"
          trigger="Zoom"
          actions={[{ key: 'fit', label: 'Fit the page', onSelect: () => {} }]}
        />
      </Toolbar>,
    )
    const zoom = page.getByRole('button', { name: 'Zoom' })
    await userEvent.keyboard('{Tab}{ArrowRight}')
    await expect.element(zoom).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('menuitem', { name: 'Fit the page' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
    await expect.element(zoom).toHaveFocus()
  })

  it('leaves a clicked key focused', async () => {
    await render(<Tools />)
    await userEvent.click(page.getByRole('button', { name: 'Eraser' }))
    await expect.element(page.getByRole('button', { name: 'Eraser' })).toHaveFocus()
  })
})
