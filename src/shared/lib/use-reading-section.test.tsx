import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useReadingSection } from './use-reading-section'

const SECTIONS = [
  { id: 'first', height: 1200 },
  { id: 'middle', height: 1200 },
  { id: 'last', height: 80 },
]

function Pages() {
  const reading = useReadingSection(SECTIONS.map(({ id }) => id))
  return (
    <>
      <output className="fixed top-0">{reading}</output>
      {SECTIONS.map(({ id, height }) => (
        <section key={id} id={id} style={{ height }} />
      ))}
    </>
  )
}

it('names a short last section once the page is read to its end', async () => {
  await page.viewport(1280, 800)
  await render(<Pages />)
  const reading = page.getByRole('status')
  await expect.element(reading).toHaveTextContent('first')
  window.scrollTo(0, document.documentElement.scrollHeight)
  await expect.element(reading).toHaveTextContent('last')
  window.scrollTo(0, 1300)
  await expect.element(reading).toHaveTextContent('middle')
})
