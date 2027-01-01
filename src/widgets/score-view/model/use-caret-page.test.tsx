import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn, SLOT_HOOK } from '@piano/ui/lib'
import { useCaretPage } from './use-caret-page'

function Pages({ caretOn }: { caretOn: number }) {
  const at = useCaretPage()
  return (
    <>
      <output>{at ? `${at.page} of ${at.pages}` : null}</output>
      {[1, 2, 3].map((page) => (
        <article key={page} {...SLOT_HOOK.on('sheet-page')}>
          {page === caretOn ? <i {...SLOT_HOOK.on('caret')} /> : null}
        </article>
      ))}
      <b data-testid="playhead" />
    </>
  )
}

it('reads the caret’s page while a playhead moves in every frame', async () => {
  const screen = await render(<Pages caretOn={1} />)
  const said = screen.getByRole('status')
  await expect.element(said).toHaveTextContent('1 of 3')
  const playhead = elementIn(screen.container, '[data-testid=playhead]', HTMLElement)
  let x = 0
  let frame = requestAnimationFrame(function move() {
    playhead?.style.setProperty('translate', `${(x += 1)}px`)
    frame = requestAnimationFrame(move)
  })
  try {
    await screen.rerender(<Pages caretOn={2} />)
    await expect.element(said).toHaveTextContent('2 of 3')
  } finally {
    cancelAnimationFrame(frame)
  }
})
