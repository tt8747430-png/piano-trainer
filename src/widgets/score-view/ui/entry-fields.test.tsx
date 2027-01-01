import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { barsOf, readDraft, writeDraft } from '@/entities/piece'
import {
  createEditorStore,
  ScoreEditorContext,
  stillEditor,
  type SheetField,
  verseText,
} from '@/features/edit-score'
import { allLocalesReady } from '@/shared/i18n'
import { keySymbol, TICKS_PER_BEAT } from '@piano/music'
import { elementIn, SLOT_HOOK } from '@piano/ui/lib'
import '@/styles/index.css'
import { FieldDocked } from './field-docked'
import { OpenField } from './OpenField'

await allLocalesReady()

const opened = async (field: SheetField, rh = 'C5/1 D5/1 E5/1 F5/1') => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh, lh: 'C3/4' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 0, layer: field.kind === 'chord' ? 'chords' : 'rh' })
  const value = stillEditor(store, { field, openField: () => undefined })
  const screen = await render(
    <ScoreEditorContext value={value}>
      <FieldDocked value>
        <OpenField anchor={null} />
      </FieldDocked>
    </ScoreEditorContext>,
  )
  const input = page.getByRole(field.kind === 'chord' ? 'combobox' : 'textbox')
  await expect.element(input).toBeVisible()
  await expect.element(input).toHaveFocus()
  const inserted = (text: string) => document.execCommand('insertText', false, text)
  return { store, screen, input, inserted }
}

type Entry = Awaited<ReturnType<typeof opened>>
const words = ({ store }: Entry) => verseText(store.getState().draft, 0)
const chords = ({ store }: Entry) =>
  barsOf(store.getState().draft).flatMap(({ bar }) => bar.chords).length
const fingers = ({ store }: Entry) =>
  store.getState().draft.hands.rh.map((n) => [n.finger, n.marks?.fingerTo])

it('goes on when a phone’s keyboard inserts the space, hyphen or underscore', async () => {
  const entry = await opened({ kind: 'lyrics', verse: 0 })
  for (const piece of ['Twin', '-', 'kle', ' ', 'star', '_']) {
    entry.inserted(piece)
    await new Promise((done) => setTimeout(done, 30))
  }
  expect(words(entry)).toBe('Twin- kle star_')
})

it('gives each word inserted at once its own note', async () => {
  const entry = await opened({ kind: 'lyrics', verse: 0 })
  entry.inserted('Twin-kle star')
  await expect.element(entry.input).toHaveValue('star')
  expect(words(entry)).toBe('Twin- kle')
})

it('keeps a chosen word when the space goes on from it', async () => {
  const entry = await opened({ kind: 'lyrics', verse: 0 })
  await userEvent.keyboard('la {ArrowLeft}')
  await expect.element(entry.input).toHaveValue('la')
  entry.inserted(' ')
  await expect.element(entry.input).toHaveValue('')
  expect(words(entry)).toBe('la')
})

it('goes on along the chord row when the space is inserted', async () => {
  const entry = await opened({ kind: 'chord' })
  entry.inserted('F ')
  await expect.element(entry.input).toHaveValue('')
  entry.inserted('G7 ')
  await expect.element(entry.input).toHaveValue('')
  expect(chords(entry)).toBe(2)
})

it('has the keys for fingering that a phone’s number pad lacks', async () => {
  const entry = await opened({ kind: 'fingering' })
  await userEvent.keyboard('2')
  await page.getByRole('button', { name: 'Finger substitution' }).click()
  await userEvent.keyboard('1')
  await page.getByRole('button', { name: 'Next note' }).click()
  await userEvent.keyboard('3')
  await page.getByRole('button', { name: 'Previous note' }).click()
  await expect.element(entry.input).toHaveValue('2-1')
  expect(fingers(entry).slice(0, 2)).toEqual([
    [2, 1],
    [3, undefined],
  ])
})

it.each([
  { field: { kind: 'lyrics', verse: 0 }, typed: 'la', kept: words, is: 'la' },
  { field: { kind: 'fingering' }, typed: '4', kept: (e: Entry) => fingers(e)[0]?.[0], is: 4 },
  {
    field: { kind: 'text' },
    typed: 'dolce',
    kept: (e: Entry) => e.store.getState().draft.hands.rh[0]?.marks?.text,
    is: 'dolce',
  },
] as const)('keeps what was typed when the page is left: $field.kind', async (each) => {
  const entry = await opened(each.field)
  await userEvent.keyboard(each.typed)
  await expect.element(entry.input).toHaveValue(each.typed)
  await entry.screen.unmount()
  expect(each.kept(entry)).toBe(each.is)
})

it.each([
  {
    field: { kind: 'lyrics', verse: 0 },
    typed: 'la',
    kept: (e: Entry) => e.store.getState().draft.hands.rh[0]?.lyrics?.[0]?.text,
  },
  { field: { kind: 'fingering' }, typed: '4', kept: (e: Entry) => String(fingers(e)[0]?.[0]) },
  {
    field: { kind: 'text' },
    typed: 'dolce',
    kept: (e: Entry) => e.store.getState().draft.hands.rh[0]?.marks?.text,
  },
  {
    field: { kind: 'dynamic' },
    typed: 'p',
    kept: (e: Entry) => e.store.getState().draft.hands.rh[0]?.marks?.dynamic,
  },
] as const)(
  'keeps what was typed when a press on the score moves on: $field.kind',
  async (each) => {
    const entry = await opened(each.field)
    await render(
      <div {...SLOT_HOOK.on('sheet-system')}>
        <button
          onPointerDown={() =>
            entry.store.dispatch({ type: 'place', tick: 2 * TICKS_PER_BEAT, layer: 'rh' })
          }
        >
          Mark
        </button>
      </div>,
    )
    await userEvent.keyboard(each.typed)
    await expect.element(entry.input).toHaveValue(each.typed)
    page
      .getByRole('button', { name: 'Mark' })
      .element()
      .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await expect.element(entry.input).toHaveValue('')
    expect(each.kept(entry)).toBe(each.typed)
  },
)

const barCount = ({ store }: Entry) => barsOf(store.getState().draft).length
const keyOf = ({ store }: Entry) => keySymbol(store.getState().draft.key)

it.each([
  { kind: 'key', typed: 'D', kept: keyOf, by: 'press', is: 'D' },
  { kind: 'key', typed: 'D', kept: keyOf, by: '{Escape}', is: 'C' },
  { kind: 'bars', typed: '+3', kept: barCount, by: 'press', is: 4 },
  { kind: 'bars', typed: '+3', kept: barCount, by: '{Escape}', is: 1 },
] as const)('leaves $typed typed in the $kind field by $by', async (each) => {
  const entry = await opened({ kind: each.kind })
  await render(
    <button {...SLOT_HOOK.on('sheet-system')} className="fixed top-1/2 left-1/2">
      Elsewhere
    </button>,
  )
  await userEvent.keyboard(each.typed)
  await expect.element(entry.input).toHaveValue(each.typed)
  if (each.by === 'press') await userEvent.click(page.getByText('Elsewhere'), { force: true })
  else await userEvent.keyboard(each.by)
  await entry.screen.unmount()
  expect(each.kept(entry)).toEqual(each.is)
})

it('keeps a relative tempo typed on a rest at that rest', async () => {
  const { input, store } = await opened({ kind: 'tempo' }, 'r/4')
  await userEvent.fill(input, 'più mosso')
  await userEvent.keyboard('{Enter}')
  expect(writeDraft(store.getState().draft).hands?.rh).toMatch(/^r\/4\[.*mosso/)
})

it('keeps the word before a relative tempo', async () => {
  const { store, input } = await opened({ kind: 'tempo' })
  await userEvent.fill(input, 'più mosso')
  await userEvent.keyboard('{Enter}')
  expect(store.getState().draft.hands.rh[0]?.marks).toMatchObject({
    expression: 'mosso',
    tempoQualifier: 'piu',
  })
})

it.each([
  ['tempo', 'più lento'],
  ['ornaments', 'trill'],
  ['ornaments', 'trillline'],
  ['techniques', 'tempo1'],
  ['techniques', 'pedal'],
  ['bars', '||'],
  ['repeats', '1'],
  ['repeats', 'segno'],
  ['repeats', 'dc'],
] as const)('keeps what is typed again in the %s field: %s', async (kind, text) => {
  const { store, input } = await opened({ kind })
  const before = store.getState().draft
  const type = async () => {
    await userEvent.fill(input, text)
    await userEvent.keyboard('{Enter}')
    return store.getState().draft
  }
  const once = await type()
  expect(once).not.toEqual(before)
  expect(await type()).toEqual(once)
})

it('shows a pick-up shorter than a beat as it was typed', async () => {
  const { store, input } = await opened({ kind: 'time' })
  await userEvent.fill(input, '4/4,0.5')
  await userEvent.keyboard('{Enter}')
  store.dispatch({ type: 'place', tick: 0, layer: 'lh' })
  await expect.element(input).toHaveValue('4/4,0.5')
})

it.each(['p<f', 'p cresc. f', 'n<f', 'f>n', 'dim. p'])(
  'writes the dynamic line %s in one step, and shows it as it was typed',
  async (text) => {
    const { store, input } = await opened({ kind: 'dynamic' })
    const before = store.getState().draft
    await userEvent.fill(input, text)
    await userEvent.keyboard('{Enter}')
    expect(store.getState().draft).not.toEqual(before)
    store.dispatch({ type: 'place', tick: 0, layer: 'lh' })
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    await expect.element(input).toHaveValue(text)
    store.dispatch({ type: 'undo' })
    expect(store.getState().draft).toEqual(before)
  },
)

it('writes a dynamic at each turn of p<f>p over the chosen notes', async () => {
  const { store, input } = await opened({ kind: 'dynamic' })
  store.dispatch({ type: 'selectAll' })
  await userEvent.fill(input, 'p<f>p')
  await userEvent.keyboard('{Enter}')
  const { draft } = store.getState()
  expect(draft.hands.rh.map((n) => n.marks?.dynamic)).toEqual(['p', undefined, 'f', 'p'])
  expect(draft.spans.map((span) => span.kind === 'hairpin' && span.form)).toEqual(['cresc', 'dim'])
})

it('says that a dynamic it can’t read is not known, and keeps what was typed', async () => {
  const { input } = await opened({ kind: 'dynamic' })
  await userEvent.fill(input, 'xyz')
  await userEvent.keyboard('{Enter}')
  await expect.element(input).toHaveAttribute('aria-invalid', 'true')
  await expect.element(input).toHaveValue('xyz')
})

it('resolves a suspension on the last of the notes the field was opened on, and shows it back', async () => {
  const { store, input } = await opened({ kind: 'figures', until: 3 * TICKS_PER_BEAT })
  await userEvent.fill(input, '6, 4->3')
  await userEvent.keyboard('{Enter}')
  expect(store.getState().draft.hands.rh.map((n) => n.marks?.figures)).toEqual([
    '6, 4->3 r=3',
    undefined,
    undefined,
    undefined,
  ])
  await expect.element(input).toHaveValue('6, 4->3 r=3')
})

it('says that figures it can’t read are not known', async () => {
  const { store, input } = await opened({ kind: 'figures' })
  await userEvent.fill(input, 'xyz')
  await userEvent.keyboard('{Enter}')
  await expect.element(input).toHaveAttribute('aria-invalid', 'true')
  expect(store.getState().draft.hands.rh[0]?.marks?.figures).toBeUndefined()
})

it('styles only the chosen letters, and keeps them styled while the text is typed on', async () => {
  const entry = await opened({ kind: 'text' }, 'C5/1[txt:with%20joy] D5/1 E5/1 F5/1')
  const field = elementIn(document, 'textarea', HTMLTextAreaElement)
  field?.setSelectionRange(5, 8)
  await page.getByRole('button', { name: 'Bold text' }).click()
  await expect
    .element(page.getByRole('button', { name: 'Bold text' }))
    .toHaveAttribute('aria-pressed', 'true')
  await userEvent.keyboard('{Control>}i{/Control}')
  field?.setSelectionRange(0, 0)
  entry.inserted('oh ')
  await page.getByRole('button', { name: 'Done' }).click()
  const [first] = entry.store.getState().draft.hands.rh
  expect(first?.marks?.text).toBe('oh with joy')
  expect(first?.marks?.textRuns).toEqual([{ style: 'character.bold-italic', from: 8, to: 11 }])
})
