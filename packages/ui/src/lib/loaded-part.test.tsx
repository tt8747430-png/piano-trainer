import { Component, type ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { loadedPart } from './loaded-part'

const Words = ({ say }: { say: string }) => <p>{say}</p>

class Caught extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError = () => ({ failed: true })
  override render() {
    return this.state.failed ? <p>Failed</p> : this.props.children
  }
}

it('shows the part the moment its code is here, and at once the next time', async () => {
  const Loaded = loadedPart(() => Promise.resolve(Words))
  const waited = vi.fn(() => <p>Waiting</p>)
  const Waiting = () => waited()
  const before = performance.now()
  const screen = await render(<Loaded props={{ say: 'Here' }} waiting={<Waiting />} />)
  await vi.waitFor(() => expect(screen.container.textContent).toBe('Here'), { interval: 5 })
  expect(performance.now() - before).toBeLessThan(250)
  waited.mockClear()
  const again = await render(<Loaded props={{ say: 'Again' }} waiting={<Waiting />} />)
  expect(again.container.textContent).toBe('Again')
  expect(waited).not.toHaveBeenCalled()
})

it('tells the page when the code cannot be loaded, and asks again the next time', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  const load = vi.fn(() => Promise.resolve(Words)).mockRejectedValueOnce(new Error('offline'))
  const Loaded = loadedPart(load)
  const shown = (
    <Caught>
      <Loaded props={{ say: 'Here' }} />
    </Caught>
  )
  const screen = await render(shown)
  await expect.element(screen.getByText('Failed')).toBeVisible()
  await screen.unmount()
  const again = await render(shown)
  await expect.element(again.getByText('Here')).toBeVisible()
})
