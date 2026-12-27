import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, beforeEach, expect, it } from 'vitest'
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

it('marks the term a link inside the app opened, and only that one', async () => {
  const root = createRootRoute()
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute: () => root, path: '/glossary', component: GlossaryPage }),
    ]),
    history: createMemoryHistory({ initialEntries: ['/glossary'] }),
  })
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
