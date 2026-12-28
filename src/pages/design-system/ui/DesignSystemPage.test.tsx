import '@/styles/index.css'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ShortcutsProvider } from '@piano/ui/lib'
import { TooltipProvider } from '@piano/ui/primitives/tooltip'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { COMPONENTS } from '../model/pages'
import { DesignSystemPage } from './DesignSystemPage'

async function open(path: string) {
  await allLocalesReady()
  const root = createRootRoute()
  const component = () => (
    <main className="flex h-dvh flex-col overflow-hidden">
      <DesignSystemPage />
    </main>
  )
  const getParentRoute = () => root
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({ getParentRoute, path: '/docs/design-system', component }),
      createRoute({ getParentRoute, path: '/docs/design-system/$page', component }),
    ]),
    history: createMemoryHistory({ initialEntries: [`/docs/design-system${path}`] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <TooltipProvider>
        <ShortcutsProvider mac>
          <SettingsStoreProvider store={createSettingsStore()}>
            <RouterProvider router={router} />
          </SettingsStoreProvider>
        </ShortcutsProvider>
      </TooltipProvider>
    </ServicesProvider>,
  )
  return router
}

it('draws an example on the page of every component', async () => {
  const router = await open('')
  const empty: string[] = []
  for (const name of COMPONENTS) {
    await router.navigate({ href: `/docs/design-system/${name}` })
    await expect.element(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible()
    if (!document.querySelector('#examples figure')) empty.push(name)
  }
  expect(empty).toEqual([])
}, 30_000)

it('leaves nothing of the page before when another one opens', async () => {
  const router = await open('/Button')
  for (const next of ['type', 'shape', 'Row', 'colours']) {
    await router.navigate({ href: `/docs/design-system/${next}` })
    await expect.poll(() => router.state.location.pathname).toContain(next)
    await expect.poll(() => document.querySelectorAll('h1').length).toBe(1)
    expect(document.querySelectorAll('nav[aria-label="On this page"]').length).toBe(1)
  }
})

it('switches the options of a live component, its code and a held state', async () => {
  await open('/Button')
  const stage = page.elementLocator(document.querySelector('[data-stage]') ?? document.body)
  const button = stage.getByRole('button')
  const controls = page.getByRole('group', { name: 'Controls' })
  const code = () => document.querySelector('figure code')?.textContent
  await controls.getByRole('switch', { name: 'disabled' }).click()
  await expect.element(button).toBeDisabled()
  expect(code()).toContain('<Button disabled>Practise</Button>')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect.element(button).toBeEnabled()
  expect(code()).toContain('<Button>Practise</Button>')
  const rest = getComputedStyle(button.element()).backgroundColor
  await page.getByRole('radio', { name: 'Hover' }).click()
  await expect.poll(() => getComputedStyle(button.element()).backgroundColor).not.toBe(rest)
})

it('keeps a switch and the component it drives in step', async () => {
  await open('/MarkButton')
  const stage = page.elementLocator(document.querySelector('[data-stage]') ?? document.body)
  const pressed = page.getByRole('group', { name: 'Controls' }).getByRole('switch', {
    name: 'on',
    exact: true,
  })
  await expect.element(pressed).toBeChecked()
  await pressed.click()
  await expect.element(stage.getByRole('button')).toHaveAttribute('aria-pressed', 'false')
  await stage.getByRole('button').click()
  await expect.element(pressed).toBeChecked()
})

it('opens the group a component belongs to from its page', async () => {
  await open('/Stepper')
  await page
    .getByRole('navigation', { name: 'Breadcrumbs' })
    .getByRole('link', { name: 'Choices and values' })
    .click()
  await expect
    .element(page.getByRole('heading', { level: 3, name: 'Choices and values' }))
    .toBeInViewport()
  expect(document.documentElement.scrollHeight).toBe(window.innerHeight)
})
