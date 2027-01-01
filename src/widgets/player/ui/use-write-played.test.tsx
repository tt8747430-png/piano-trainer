import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { insertChord, sectionChords, sheetToText } from '@piano/music/arrangement'
import { createPiecesStore, PiecesStoreProvider } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { ServicesProvider } from '@/shared/lib/services'
import { useChordTrack, type ChordTrackInHand } from '../model/use-chord-track'
import { useWritePlayed } from './use-write-played'

const CONNECTED = { state: 'connected', devices: ['P-45'] } as const
const C = [60, 64, 67]
const A_MINOR = [57, 60, 64]
const HANDFUL = [60, 61, 62, 63]

function Writer({ hand }: { hand: ChordTrackInHand }) {
  const writing = useWritePlayed({
    hand,
    rests: false,
    edits: {
      writeChord: (chord) =>
        hand.editShown((sheet) => ({
          ...sheet,
          sections: sheet.sections.map((section) =>
            insertChord(section, sectionChords(section).length, chord, sheet.meter),
          ),
        })),
    },
  })
  return (
    <>
      <button onClick={() => writing.turn(!writing.on)}>{writing.on ? 'on' : 'off'}</button>
      <button onClick={() => hand.edit((sheet) => ({ ...sheet, meter: '3/4' }))}>change</button>
      <button onClick={hand.undo}>undo</button>
      <output>{sheetToText(hand.sheet)}</output>
    </>
  )
}

function Sheet() {
  const hand = useChordTrack(undefined)
  return hand ? <Writer hand={hand} /> : null
}

it('writes what is played once it is on, and a handful takes back only what was played', async () => {
  const keyboard = pretendKeyboard()
  const strike = (keys: readonly number[]) => {
    keys.forEach((key) => keyboard.press(midi(key)))
    keys.forEach((key) => keyboard.lift(midi(key)))
  }
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: { ...keyboard.port, current: () => CONNECTED },
        arranger: createWebArranger(),
      }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <PiecesStoreProvider store={createPiecesStore()}>
          <Sheet />
        </PiecesStoreProvider>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const sheet = () => page.getByRole('status').element().textContent
  strike(C)
  await page.getByText('off').click()
  await expect.element(page.getByText('on', { exact: true })).toBeVisible()
  strike(C)
  await expect.poll(sheet).toBe('C 4/4; verse: C')
  strike(A_MINOR)
  await expect.poll(sheet).toBe('C 4/4; verse: C | Am')
  strike(HANDFUL)
  await expect.poll(sheet).toBe('C 4/4; verse: C')
  strike(A_MINOR)
  await expect.poll(sheet).toBe('C 4/4; verse: C | Am')
  await page.getByText('undo').click()
  strike(HANDFUL)
  await expect.poll(sheet).not.toContain('C | ')
  await expect.poll(sheet).not.toContain('verse: C')
  strike(C)
  await expect.poll(sheet).toBe('C 4/4; verse: C')
  await page.getByText('change').click()
  await expect.poll(sheet).toMatch(/^C 3\/4/)
  const changed = sheet()
  strike(HANDFUL)
  strike(A_MINOR)
  await expect.poll(sheet).toBe(`${changed} | Am`)
})
