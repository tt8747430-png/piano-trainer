import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { type KeyRange, midi } from '@piano/music'
import '@/styles/index.css'
import { NoteSpelling } from '../../lib/note-spelling'
import type { KeyMarks } from './key-look'
import { PianoKeyboard } from './PianoKeyboard'

await allLocalesReady()

const TWO_OCTAVES: KeyRange = { from: midi(48), to: midi(72) }
const TRIAD: KeyRange = { from: midi(65), to: midi(72) }

const keyboard = (width: number, shows?: KeyRange, marks?: KeyMarks, leastKeyPx = 26) => (
  <div style={{ width }}>
    <PianoKeyboard
      view={{ kind: '2d', shows, leastKeyPx }}
      fits={TWO_OCTAVES}
      hands={false}
      namedKeys="c"
      marks={marks}
      onKeyPress={() => undefined}
    />
  </div>
)

const shows = (name: string) => {
  const view = document.querySelector('[data-slot="keys-scroller"]')?.getBoundingClientRect()
  const key = page.getByRole('button', { name, exact: true }).element().getBoundingClientRect()
  return view !== undefined && key.left >= view.left - 1 && key.right <= view.right + 1
}

describe('the keys when the screen is turned', () => {
  it('stay where they were', async () => {
    const screen = await render(keyboard(300))
    await expect.poll(() => shows('C4')).toBe(true)
    await screen.rerender(keyboard(700))
    await expect.poll(() => shows('C4')).toBe(true)
    await screen.rerender(keyboard(300))
    await expect.poll(() => shows('C4')).toBe(true)
  })

  it('keep the answer in sight', async () => {
    const screen = await render(keyboard(390, TRIAD))
    await expect.poll(() => shows('F4') && shows('C5')).toBe(true)
    await screen.rerender(keyboard(844, TRIAD))
    await expect.poll(() => shows('F4') && shows('C5')).toBe(true)
    await screen.rerender(keyboard(390, TRIAD))
    await expect.poll(() => shows('F4') && shows('C5')).toBe(true)
  })
})

describe('the keys of two hands on a small phone', () => {
  it('get narrower until both hands show, where the piano may', async () => {
    await render(keyboard(320, TWO_OCTAVES, undefined, 20))
    await expect.poll(() => shows('C3') && shows('C5')).toBe(true)
  })
})

describe('the keys on the next page', () => {
  it('open on their own notes, not where the last page left its keys', async () => {
    const low: KeyRange = { from: midi(48), to: midi(55) }
    const root = createRootRoute()
    const pages = [
      { path: '/low', shows: low },
      { path: '/high', shows: TRIAD },
    ].map(({ path, shows: asked }) =>
      createRoute({
        getParentRoute: () => root,
        path,
        component: () => <div key={path}>{keyboard(300, asked)}</div>,
      }),
    )
    const router = createRouter({
      routeTree: root.addChildren(pages),
      history: createMemoryHistory({ initialEntries: ['/high'] }),
      scrollRestoration: true,
    })
    await render(<RouterProvider router={router} />)
    await expect.poll(() => shows('C5')).toBe(true)
    document.querySelector('[data-slot="keys-scroller"]')?.scrollBy({ left: 40 })
    await new Promise(requestAnimationFrame)
    await router.navigate({ href: '/low' })
    await expect.poll(() => shows('C3') && shows('G3')).toBe(true)
  })
})

describe('the names on the keys', () => {
  it.each(['16px', '32px'])('fit their key with text at %s', async (size) => {
    document.documentElement.style.fontSize = size
    const sol = new Map([[midi(67), { tone: 'scale', text: 'Соль' }]] as const)
    await render(keyboard(390, undefined, sol))
    const name = document.querySelector('[data-glyph=Соль]')
    const key = name?.closest('button')
    if (!name || !key) throw new Error('No name is drawn on the key')
    expect(name.getBoundingClientRect().width).toBeLessThanOrEqual(key.clientWidth)
    document.documentElement.style.fontSize = ''
  })
})

it('says each key as it is written, and the keys around it with the same accidentals', async () => {
  const marks: KeyMarks = new Map([
    [midi(63), { tone: 'scale', note: { letter: 'E', accidental: -1 } }],
    [midi(59), { tone: 'scale', note: { letter: 'C', accidental: -1 } }],
  ])
  const screen = await render(keyboard(700, undefined, marks))
  const said = (key: number) =>
    document.querySelector(`[data-midi="${key}"]`)?.getAttribute('aria-label')
  expect([63, 59, 58, 60].map(said)).toEqual(['E flat 4', 'C flat 4', 'B flat 3', 'C4'])
  await screen.rerender(keyboard(700))
  expect([63, 59, 58, 60].map(said)).toEqual(['D sharp 4', 'B3', 'A sharp 3', 'C4'])
})

it('fits every name to the narrowest key', async () => {
  const wide: KeyRange = { from: midi(43), to: midi(76) }
  const marks: KeyMarks = new Map([[midi(43), { tone: 'scale', text: 'Соль' }]])
  await render(<NoteSpelling value={() => 'До'}>{keyboard(328, wide, marks, 16)}</NoteSpelling>)
  await document.fonts.ready
  const beyond = () =>
    ['Соль', 'До3', 'До4', 'До5'].filter((text) => {
      const name = document.querySelector(`[data-midi] [data-glyph=${text}]`)
      const key = name?.closest('button')
      return !name || !key || name.getBoundingClientRect().width > key.offsetWidth
    })
  await expect.poll(beyond).toEqual([])
})

it('writes every note word on the keys in one size', async () => {
  const words = [
    [67, 'Соль'],
    [69, 'Ля'],
    [71, 'Си'],
    [66, 'Фа♯'],
  ] as const
  const marks: KeyMarks = new Map(
    words.map(([key, text]) => [midi(key), { tone: 'scale', text }] as const),
  )
  await render(keyboard(390, undefined, marks))
  const sizes = [...document.querySelectorAll('[data-midi] [data-glyph]')]
    .filter((name) => /^(Соль|Ля|Си|Фа)/u.test(name.getAttribute('data-glyph') ?? ''))
    .map((name) => Math.round(parseFloat(getComputedStyle(name).fontSize) * 10))
  expect(sizes).toHaveLength(words.length)
  expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(5)
})

it('fits the note word under a voice letter to its key', async () => {
  const marks: KeyMarks = new Map([
    [midi(67), { tone: 'root', text: 'A', note: { letter: 'G', accidental: 0 } }],
  ])
  await render(<NoteSpelling value={() => 'Соль'}>{keyboard(300, undefined, marks)}</NoteSpelling>)
  const beyond = () => {
    const name = document.querySelector('[data-midi="67"] [data-glyph=Соль]')
    const key = name?.closest('button')
    return name && key ? name.getBoundingClientRect().width - key.clientWidth : null
  }
  await expect.poll(beyond).toBeLessThanOrEqual(0)
})

it('keeps a black key’s note word inside the lowest keyboard', async () => {
  await render(
    <div style={{ width: 660 }}>
      <PianoKeyboard
        view={{ kind: '2d', shows: undefined, leastKeyPx: 26 }}
        fits={TWO_OCTAVES}
        hands={false}
        height={72}
        namedKeys="c"
        onKeyPress={() => undefined}
        marks={new Map([[midi(61), { tone: 'root', text: 'Ре♭' }]])}
      />
    </div>,
  )
  await document.fonts.ready
  const name = document.querySelector('[data-midi="61"] [data-glyph^=Ре]')
  const key = name?.closest('button')
  if (!name || !key) throw new Error('No name is drawn on the key')
  expect(name.getBoundingClientRect().top).toBeGreaterThanOrEqual(key.getBoundingClientRect().top)
})

it('keeps a degree and the note word under it inside a black key', async () => {
  await render(
    <NoteSpelling value={() => 'Ми♭'}>
      <div style={{ width: 370 }}>
        <PianoKeyboard
          view={{ kind: '2d', shows: undefined, leastKeyPx: 30 }}
          fits={TWO_OCTAVES}
          hands={false}
          height={100}
          namedKeys="c"
          onKeyPress={() => undefined}
          marks={
            new Map([
              [midi(63), { tone: 'root', text: '♭3', note: { letter: 'E', accidental: -1 } }],
            ])
          }
        />
      </div>
    </NoteSpelling>,
  )
  await document.fonts.ready
  const degree = document.querySelector('[data-midi="63"] [data-glyph="♭3"]')
  const key = degree?.closest('button')
  if (!degree || !key) throw new Error('No degree is drawn on the key')
  expect(degree.getBoundingClientRect().top).toBeGreaterThanOrEqual(
    key.getBoundingClientRect().top + 2,
  )
})

it('draws every Roman numeral on a black key at one size, inside the key', async () => {
  const numerals = ['V', 'VI', '♭VII']
  await render(
    keyboard(
      360,
      undefined,
      new Map(
        numerals.map((text, i) => [midi([54, 56, 58][i] ?? 54), { tone: 'scale', text }] as const),
      ),
    ),
  )
  await document.fonts.ready
  const drawn = numerals.map((text) => {
    const name = document.querySelector(`[data-glyph="${text}"]`)
    const key = name?.closest('button')
    if (!name || !key) throw new Error(`No ${text} is drawn on a key`)
    expect(name.getBoundingClientRect().width).toBeLessThanOrEqual(key.clientWidth)
    return getComputedStyle(name).fontSize
  })
  expect(new Set(drawn).size).toBe(1)
})

it('ticks a right key, with its note or without', async () => {
  const marks: KeyMarks = new Map([
    [midi(60), { tone: 'right' }],
    [midi(64), { tone: 'right', note: { letter: 'E', accidental: 0 } }],
  ])
  await render(keyboard(700, undefined, marks))
  for (const name of ['C4', 'E4'])
    expect(
      page.getByRole('button', { name }).element().querySelector('[data-glyph="✓"]'),
    ).not.toBeNull()
})
