import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { qualityParams } from '@/shared/lib'
import { note, noteParam, writtenSymbol } from '@/shared/lib/music'
import '@/styles/index.css'
import { viewChord } from '../model/chord-view'
import { ChordSheet } from './ChordSheet'

await allLocalesReady()

const nothing = () => undefined

it('lets the wheel scroll the page over the staff', async () => {
  await i18n.changeLanguage('en')
  const { chord, placed, fingers } = viewChord({
    root: noteParam(note('C')),
    ...qualityParams('maj'),
    voicing: 'close',
    inversion: 0,
    hands: 'rh',
  })
  await render(
    <div style={{ height: 3000 }}>
      <ChordSheet
        chords={[{ placed, fingers, symbol: writtenSymbol(chord) }]}
        at={0}
        onPick={nothing}
        onName={nothing}
        onAdd={nothing}
      />
    </div>,
  )
  const staff = page.getByRole('region')
  await expect.element(staff.getByRole('button', { name: 'Add a chord' })).toBeVisible()
  await userEvent.wheel(staff, { delta: { y: 200 } })
  await expect.poll(() => window.scrollY).toBeGreaterThan(100)
})
