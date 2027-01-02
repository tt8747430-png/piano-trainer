import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { chordTrackOf, createPiecesStore, defaultBand, PiecesStoreProvider } from '@/entities/piece'
import { saveInHandAs } from '@/features/manage-items'
import { relayMeter, sheetToText, textToSheet } from '@piano/music/arrangement'
import { useChordTrack } from './use-chord-track'

const sheetOf = (text: string) => {
  const read = textToSheet(text)
  if (!read) throw new Error(`not a chord sheet: ${text}`)
  return read
}

async function twoSheets() {
  const pieces = createPiecesStore()
  const save = (name: string, text: string) => {
    const track = chordTrackOf(sheetOf(text))
    const id =
      track &&
      saveInHandAs(pieces, name, {
        name,
        ...track,
        tempo: 100,
        band: defaultBand(),
      })
    if (!id) throw new Error('nothing was saved')
    return id
  }
  const first = save('First', 'C 4/4; verse: C | G')
  const second = save('Second', 'C 4/4; verse: Am | F')
  const { result, rerender } = await renderHook(
    ({ id }: { id: string } = { id: first }) => useChordTrack(id),
    {
      initialProps: { id: first },
      wrapper: ({ children }: { children: ReactNode }) => (
        <PiecesStoreProvider store={pieces}>{children}</PiecesStoreProvider>
      ),
    },
  )
  const hand = () => {
    if (!result.current) throw new Error('no sheet in hand')
    return result.current
  }
  const text = () => sheetToText(hand().sheet)
  return { first, second, hand, text, open: (id: string) => rerender({ id }) }
}

it('takes back a change of the sheet it was made in, and leaves the one now open alone', async () => {
  const { first, second, hand, text, open } = await twoSheets()
  const before = text()
  await open(first)
  hand().edit((sheet) => ({ ...sheet, sections: [] }))
  await open(first)
  const { undo } = hand()
  await open(second)
  const other = sheetOf('C 4/4; verse: Am | F')
  undo()
  await open(second)
  hand().edit((sheet) => ({ ...sheet, sections: [...sheet.sections, ...sheet.sections] }))
  await open(second)
  expect(text()).toBe(sheetToText({ ...other, sections: [...other.sections, ...other.sections] }))
  await open(first)
  expect(text()).toBe(before)
})

it('takes back a style together with the metre it brought', async () => {
  const { first, hand, text, open } = await twoSheets()
  hand().setBand({ piano: { on: false, level: 70 } })
  await open(first)
  const [before, style] = [text(), hand().band.style]
  hand().edit((sheet) => relayMeter(sheet, '3/4'), { style: 'waltz', pianoOn: true })
  await open(first)
  expect([hand().sheet.meter, hand().band.style]).toEqual(['3/4', 'waltz'])
  hand().undo()
  await open(first)
  expect([text(), hand().band.style]).toEqual([before, style])
  expect(hand().band.piano).toEqual({ on: false, level: 70 })
  hand().redo()
  await open(first)
  expect([hand().sheet.meter, hand().band.style]).toEqual(['3/4', 'waltz'])
  expect(hand().band.piano).toEqual({ on: true, level: 70 })
})

it('keeps each of two changes to a saved sheet’s band made in one go', async () => {
  const { first, hand, open } = await twoSheets()
  const { setBand } = hand()
  setBand({ volume: 40 })
  setBand({ countIn: 2 })
  await open(first)
  expect(hand().band).toMatchObject({ volume: 40, countIn: 2 })
})
