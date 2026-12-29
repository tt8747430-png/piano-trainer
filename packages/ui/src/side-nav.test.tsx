import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn } from './lib'
import { EmbeddedScreen } from './EmbeddedScreen'
import { SideNav } from './SideNav'

const nav = (
  <SideNav
    label="Practice"
    current="songs"
    parts={[{ items: [{ id: 'songs', label: 'Songs' }] }]}
    link={(id, props) => <a href={`#${id}`} aria-current="page" {...props} />}
  />
)

const scrolled = async (shown: typeof nav) => {
  const page = await render(
    <div data-page style={{ height: 200, overflowY: 'auto' }}>
      <div style={{ height: 900 }} />
      {shown}
    </div>,
  )
  return elementIn(page.container, '[data-page]', HTMLElement)?.scrollTop
}

test('the list brings its current page into view', async () => {
  expect(await scrolled(nav)).toBeGreaterThan(0)
})

test('a list shown as an example leaves the page where it is', async () => {
  expect(await scrolled(<EmbeddedScreen>{nav}</EmbeddedScreen>)).toBe(0)
})
