import { checkPattern, type Pattern } from '@ui-sdk/core/testing'
import axe from 'axe-core'
import { Copy, Home, Library, Printer, Search, Settings, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { localeReady } from '@/shared/i18n'
import type { SpelledNote } from '@/shared/lib/music'
import '@/styles/index.css'
import { ActionMenu } from './ActionMenu'
import { ActSearch } from './ActSearch'
import { BandModes, ModePanel, ModeScreen } from './Band'
import { CheckedRows } from './CheckedRows'
import { OctaveGrid } from './pickers/OctaveGrid'
import { Rail, RailButton, RailPanel } from './Rail'
import { ToolKey } from './ToolKey'
import { Toolbar, ToolbarItem } from './Toolbar'
import { ChoiceChips } from './ChoiceChips'
import { ConfirmDialog } from './ConfirmDialog'
import { Dropdown } from './Dropdown'
import { FormDialog } from './FormDialog'
import { Listbox } from './Listbox'
import { NumberEntry } from './NumberEntry'
import { Checkbox } from './primitives/checkbox'
import { Switch } from './primitives/switch'
import { Segmented } from './Segmented'
import { VolumeSlider } from './VolumeSlider'

// Every widget of the kit, held to its WAI-ARIA pattern (roles, names, states, one tab stop, the
// pattern's keys, focus kept out of the page behind) and to axe, in a real browser.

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

// A dialog opens from a button, as in the app, so closing it has somewhere to put focus back.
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

function Volume() {
  const [value, setValue] = useState(80)
  return <VolumeSlider label="Volume" setting="Piano" value={value} onChange={setValue} />
}

function Note() {
  const [value, setValue] = useState<SpelledNote>({ letter: 'C', accidental: 0 })
  return <OctaveGrid label="Root" split value={value} onChoose={setValue} />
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

// The mode tabs sit in the band and name the screen's work area, as on the score pages.
function Modes({ waiting }: { waiting?: string }) {
  const [mode, setMode] = useState<'practice' | 'edit'>(waiting ? 'edit' : 'practice')
  return (
    <ModeScreen mode={mode}>
      <div className="flex bg-band p-3">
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
      <ActSearch
        open={open}
        onOpenChange={setOpen}
        acts={[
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
  // The element the check starts from: a popup's trigger, after it opens the popup.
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
    (button) => button.getAttribute('aria-label') === name || button.textContent?.includes(name),
  )
  if (!trigger) throw new Error(`no button ${name}`)
  await userEvent.click(trigger)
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
    name: 'the dropdown',
    pattern: 'listbox',
    ui: (
      <Chosen>
        {(value, set) => <Dropdown label="Key" value={value} onChange={set} options={KEYS} />}
      </Chosen>
    ),
    root: async (container) => {
      const trigger = container.querySelector('[role="combobox"]')
      if (!(trigger instanceof HTMLElement)) throw new Error('no combobox')
      await userEvent.click(trigger)
      return trigger
    },
  },
  {
    name: 'the segmented control',
    pattern: 'radio-group',
    ui: (
      <Chosen>
        {(value, set) => <Segmented label="Key" value={value} onChange={set} options={KEYS} />}
      </Chosen>
    ),
    root: byRole('radiogroup'),
  },
  {
    name: 'the choice chips',
    pattern: 'radio-group',
    ui: (
      <Chosen>
        {(value, set) => <ChoiceChips label="Key" value={value} onChange={set} options={KEYS} />}
      </Chosen>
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
    name: 'the checkbox',
    pattern: 'checkbox',
    ui: <Checkbox aria-label="Loop" />,
    root: byRole('checkbox'),
  },
  {
    name: 'the checked rows',
    pattern: 'radio-group',
    ui: (
      <Chosen>
        {(value, set) => <CheckedRows label="Key" value={value} onChange={set} options={KEYS} />}
      </Chosen>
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
          {(value, set) => <Dropdown label="Key" value={value} onChange={set} options={KEYS} />}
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

// Rules about a whole page, not one widget.
const PAGE_RULES = {
  region: { enabled: false },
  'landmark-one-main': { enabled: false },
  'page-has-heading-one': { enabled: false },
}

// checkPattern looks for a closed popup two frames after Escape, and Base UI takes it out of the
// page only once React's effects have run, which on a busy machine can be a frame later. A popup
// check gets a second try for that; a popup that never closes still fails both.
const POPUPS: ReadonlySet<string> = new Set(['menu', 'dialog', 'alertdialog'])

describe('every widget of the kit', () => {
  for (const { name, pattern, ui, root } of CASES) {
    it(
      `${name} follows the ${pattern} pattern`,
      { retry: POPUPS.has(pattern) ? 1 : 0 },
      async () => {
        const { container } = await render(ui)
        await checkPattern(await root(container), pattern)
      },
    )

    it(`${name} passes axe`, async () => {
      const { container } = await render(ui)
      await root(container)
      // Base UI's focus guards are hidden on purpose: they only send Tab back into the popup.
      const { violations } = await axe.run(
        { include: [document.body], exclude: [['[data-base-ui-focus-guard]']] },
        { rules: PAGE_RULES },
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

// checkPattern's own key events lose focus on Base UI's edge-aligned thumb, though real keys keep
// it, so the slider's pattern is checked here with real keys.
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
    const { violations } = await axe.run(document.body, { rules: PAGE_RULES })
    expect(violations.map((v) => v.id)).toEqual([])
  })
})

// The note grid follows the radio-group pattern but for two keys: arrows move by place in its four
// columns, and they move focus without choosing, since choosing a note closes the picker.
describe('the octave grid', () => {
  it('moves focus by place, and chooses only on Enter or Space', async () => {
    const chosen: string[] = []
    await render(
      <OctaveGrid
        label="Root"
        split={false}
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
    // D♭, the black key after C.
    expect(chosen).toEqual(['D-1'])
  })

  it('passes axe', async () => {
    await render(<Note />)
    const { violations } = await axe.run(document.body, { rules: PAGE_RULES })
    expect(violations.map((v) => v.id)).toEqual([])
  })
})

// The action search is a command palette: its list always shows, so Escape closes the palette,
// not a popup inside it, and focus goes back to what opened it.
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
      { include: [document.body], exclude: [['[data-base-ui-focus-guard]']] },
      { rules: PAGE_RULES },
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
    const { violations } = await axe.run(document.body, { rules: PAGE_RULES })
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
    // Eraser was only looked at, not pressed: coming back lands on Select again.
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}{Tab}')
    await expect.element(page.getByRole('button', { name: 'Select' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}{Enter}{Tab}')
    await expect.element(page.getByRole('button', { name: 'After' })).toHaveFocus()
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    await expect.element(page.getByRole('button', { name: 'Pen' })).toHaveFocus()
  })

  it('leaves a clicked key focused', async () => {
    await render(<Tools />)
    await userEvent.click(page.getByRole('button', { name: 'Eraser' }))
    await expect.element(page.getByRole('button', { name: 'Eraser' })).toHaveFocus()
  })
})
