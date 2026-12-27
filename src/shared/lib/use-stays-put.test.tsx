import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { useStaysPut } from './use-stays-put'

const FOLDERS = ['Pop', 'Rock', 'Jazz', 'Blues', 'Soul']

function Folders() {
  const [folded, setFolded] = useState(true)
  const staysPut = useStaysPut()
  return FOLDERS.map((name) => (
    <section key={name}>
      <button
        style={{ height: 40 }}
        onClick={(event) => {
          staysPut(event.currentTarget)
          setFolded(false)
        }}
      >
        {name}
      </button>
      {folded ? null : <div style={{ height: 900 }} />}
    </section>
  ))
}

it('keeps a heading where it is while the folders open around it', async () => {
  window.scrollTo({ top: 0, behavior: 'instant' })
  await render(<Folders />)
  const heading = page.getByRole('button', { name: 'Blues' })
  const top = heading.element().getBoundingClientRect().top
  await heading.click()
  await expect.poll(() => document.documentElement.scrollHeight).toBeGreaterThan(4000)
  await new Promise((done) => setTimeout(done, 100))
  expect(heading.element().getBoundingClientRect().top).toBeCloseTo(top, 0)
})
