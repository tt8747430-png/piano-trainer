import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { noteDropTarget } from '@/features/edit-score'
import { setPaletteNames } from '@/features/preferences'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { KeyGrid, PaletteKey, TermKey } from './palette-keys'

await allLocalesReady()

const drawn = async (names: boolean) => {
  const settings = createSettingsStore()
  setPaletteNames(settings, names)
  await render(
    <SettingsStoreProvider store={settings}>
      <KeyGrid label="Notes">
        <PaletteKey label="Staccato">·</PaletteKey>
        <TermKey label="Largo" term="Largo" meaning="Broad" onClick={() => {}} />
      </KeyGrid>
    </SettingsStoreProvider>,
  )
  return page.getByRole('button', { name: 'Staccato' })
}

it('keeps a key’s name for screen readers only when names are off', async () => {
  await expect.element(await drawn(false)).not.toHaveTextContent('Staccato')
})

it('writes the name beside the sign when names are on', async () => {
  await expect.element(await drawn(true)).toHaveTextContent('·Staccato')
})

it('writes what a printed word means, not the word twice', async () => {
  await drawn(true)
  const largo = page.getByRole('button', { name: 'Largo' })
  await expect.element(largo).toHaveTextContent('LargoBroad')
})

it('says why a printed word waits, and which one is chosen', async () => {
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <KeyGrid label="Dynamics">
        <TermKey label="poco" term="poco" meaning="A little" pressed onClick={() => {}} />
        <TermKey
          label="molto"
          term="molto"
          meaning="Very"
          reason="Choose a note."
          onClick={() => {}}
        />
      </KeyGrid>
    </SettingsStoreProvider>,
  )
  await expect.element(page.getByRole('button', { name: 'poco', pressed: true })).toBeVisible()
  await expect
    .element(page.getByRole('button', { name: 'molto' }))
    .toHaveAccessibleDescription('Choose a note.')
})

it('draws a chosen key’s sign in the colour made for the chosen blue', async () => {
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <KeyGrid label="Notes">
        <PaletteKey label="Staccato" pressed>
          ·
        </PaletteKey>
      </KeyGrid>
      <p className="text-primary-foreground">white</p>
    </SettingsStoreProvider>,
  )
  const white = getComputedStyle(page.getByText('white').element()).color
  await expect.element(page.getByRole('button', { name: 'Staccato' })).toHaveStyle({ color: white })
})

it('lines up the names of small and large signs, in rows of one height', async () => {
  const settings = createSettingsStore()
  setPaletteNames(settings, true)
  await render(
    <SettingsStoreProvider store={settings}>
      <div style={{ width: 200 }}>
        <KeyGrid label="Notes">
          <PaletteKey label="Staccato">
            <span className="size-5" />
          </PaletteKey>
          <PaletteKey label="Triplet">
            <span className="h-11.5 w-11.5" />
          </PaletteKey>
        </KeyGrid>
      </div>
    </SettingsStoreProvider>,
  )
  const placed = ['Staccato', 'Triplet'].map((name) => ({
    height: page.getByRole('button', { name }).element().getBoundingClientRect().height,
    left: page.getByText(name).element().getBoundingClientRect().left,
  }))
  expect(placed[1]).toEqual(placed[0])
})

it('starts every printed word and its meaning at one edge', async () => {
  const settings = createSettingsStore()
  setPaletteNames(settings, true)
  await render(
    <SettingsStoreProvider store={settings}>
      <div style={{ width: 200 }}>
        <KeyGrid label="Tempo">
          <TermKey label="Grave" term="Grave" meaning="Solemn" onClick={() => {}} />
          <TermKey label="Calmly" term="Tranquillamente" meaning="Calm" onClick={() => {}} />
        </KeyGrid>
      </div>
    </SettingsStoreProvider>,
  )
  const left = (text: string) =>
    page.getByText(text, { exact: true }).element().getBoundingClientRect().left
  expect(new Set(['Grave', 'Solemn', 'Tranquillamente', 'Calm'].map(left)).size).toBe(1)
})

function WaitingFermata({ write }: { write: () => void }) {
  const [chosen, setChosen] = useState(false)
  const choose = () => {
    setChosen(true)
    return true
  }
  return (
    <>
      <PaletteKey label="Fermata" onClick={write} {...(!chosen && { reason: 'Choose a note.' })}>
        ·
      </PaletteKey>
      <div
        ref={noteDropTarget(choose)}
        style={{ position: 'fixed', top: 200, left: 100, width: 100, height: 100 }}
      />
    </>
  )
}

it('writes a key that waits for a note on the note it is dropped on', async () => {
  const write = vi.fn()
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <WaitingFermata write={write} />
    </SettingsStoreProvider>,
  )
  const drag = (on: EventTarget, type: string, clientX: number, clientY: number) =>
    on.dispatchEvent(
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, clientX, clientY }),
    )
  drag(page.getByRole('button', { name: 'Fermata' }).element(), 'pointerdown', 10, 10)
  drag(window, 'pointermove', 150, 250)
  drag(window, 'pointerup', 150, 250)
  await vi.waitFor(() => expect(write).toHaveBeenCalledOnce())
})
