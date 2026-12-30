import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { keepContent } from '@/shared/api/content'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { GlossaryPage } from './GlossaryPage'

await allLocalesReady()

const CLEAR = 'rgba(0, 0, 0, 0)'
const TERMS = [
  {
    id: 'accent',
    heading: { en: 'Accent', ru: 'Акцент' },
    text: { en: 'A louder note.', ru: 'Нота громче соседних.' },
  },
  {
    id: 'accidental',
    heading: { en: 'Accidental', ru: 'Знак альтерации' },
    text: { en: 'A sharp, flat or natural.', ru: 'Диез, бемоль или бекар.' },
  },
]

beforeEach(() =>
  keepContent([
    { kind: 'document', id: 'glossary', version: 'a', body: { id: 'glossary', sections: TERMS } },
  ]),
)
afterEach(() => keepContent([]))

const opened = (address: string) => {
  const root = createRootRoute()
  return createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/glossary', component: GlossaryPage }),
    ]),
    history: createMemoryHistory({ initialEntries: [address] }),
  })
}

it('keeps the search in the address, so a reload keeps it', async () => {
  const router = opened('/glossary?q=accid')
  await render(<RouterProvider router={router} />)
  await expect.element(page.getByRole('searchbox')).toHaveValue('accid')
  expect(document.getElementById('accent')).toBeNull()
  await page.getByRole('searchbox').fill('accent')
  await expect.poll(() => router.state.location.search).toEqual({ q: 'accent' })
})

it('marks the term a link inside the app opened, and only that one', async () => {
  const router = opened('/glossary')
  await render(<RouterProvider router={router} />)
  const paint = (id: string) => {
    const term = document.getElementById(id)
    return term ? getComputedStyle(term).backgroundColor : null
  }
  await expect.poll(() => paint('accent')).toBe(CLEAR)
  await router.navigate({ href: '/glossary#accent' })
  await expect.poll(() => paint('accent')).not.toBe(CLEAR)
  await router.navigate({ href: '/glossary#accidental' })
  await expect.poll(() => paint('accidental')).not.toBe(CLEAR)
  expect(paint('accent')).toBe(CLEAR)
})

it('marks the tapped letter on a low screen', async () => {
  const section = (heading: string) => ({
    id: heading.toLowerCase(),
    heading: { en: heading, ru: heading },
    text: { en: 'A short text.', ru: 'Короткий текст.' },
  })
  keepContent([
    {
      kind: 'document',
      id: 'glossary',
      version: 'b',
      body: { id: 'glossary', sections: ['Accent', 'Bar', 'Chord'].map(section) },
    },
  ])
  await page.viewport(844, 390)
  await render(<RouterProvider router={opened('/glossary')} />)
  const letter = (name: string) => page.getByRole('link', { name, exact: true })
  await expect.element(letter('A')).toHaveAttribute('aria-current', 'location')
  await letter('B').click()
  await expect.element(letter('B')).toHaveAttribute('aria-current', 'location')
})
