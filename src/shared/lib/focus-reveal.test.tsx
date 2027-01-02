import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { startFocusReveal } from './focus-reveal'
import { SLOT_HOOK } from '@piano/ui/lib'

let stop: () => void
beforeEach(() => {
  stop = startFocusReveal()
})
afterEach(() => {
  stop()
  window.scrollTo(0, 0)
})

describe('revealing what takes the focus', () => {
  it('leaves the page where it is when the focus goes to what is pinned at the top', async () => {
    await render(
      <div style={{ height: 4000 }}>
        <header {...SLOT_HOOK.on('screen-bar')} className="sticky top-0 h-16">
          <button type="button">Back</button>
        </header>
        <nav className="sticky top-screen-bar">
          <a href="#a">A</a>
        </nav>
      </div>,
    )
    window.scrollTo({ top: 1500, behavior: 'instant' })
    await expect.element(page.getByRole('button', { name: 'Back' })).toBeInTheDocument()
    await userEvent.tab()
    await expect.element(page.getByRole('button', { name: 'Back' })).toHaveFocus()
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    expect(window.scrollY).toBe(1500)
    await userEvent.tab()
    await expect.element(page.getByRole('link', { name: 'A' })).toHaveFocus()
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    expect(window.scrollY).toBe(1500)
  })

  it('stays at the section a link opened when the page’s title is given the focus', async () => {
    await render(
      <div style={{ height: 4000 }}>
        <h1 tabIndex={-1}>Songs</h1>
      </div>,
    )
    await userEvent.tab()
    window.scrollTo({ top: 1500, behavior: 'instant' })
    const title = page.getByRole('heading', { name: 'Songs' }).element()
    if (title instanceof HTMLElement) title.focus({ preventScroll: true })
    await expect.element(title).toHaveFocus()
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    expect(window.scrollY).toBe(1500)
  })
})
