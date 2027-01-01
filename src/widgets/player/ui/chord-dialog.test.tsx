import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { C_MAJOR, midi, printedChord, type Chord } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { ChordDialog } from './ChordDialog'

await allLocalesReady()

const nothing = () => undefined

it('takes the chord played on a MIDI keyboard once every key is up', async () => {
  const keyboard = pretendKeyboard()
  const onChord = vi.fn<(chord: Chord) => void>()
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: keyboard.port,
        arranger: createWebArranger(),
      }}
    >
      <ChordDialog
        open
        onOpenChange={nothing}
        chord={{ root: { letter: 'C', accidental: 0 }, quality: 'maj' }}
        beats={4}
        wrong={null}
        musicKey={C_MAJOR}
        before={undefined}
        onChord={onChord}
        onBeats={nothing}
        onPlayFrom={nothing}
        onDuplicate={nothing}
        onRemove={nothing}
      />
    </ServicesProvider>,
  )
  const strike = (...keys: number[]) => {
    for (const key of keys) keyboard.press(midi(key))
    for (const key of keys) keyboard.lift(midi(key))
  }
  strike(60)
  strike(57, 60, 64, 67)
  strike(52, 55, 60)
  expect(onChord.mock.calls.map(([chord]) => printedChord(chord))).toEqual(['Am7', 'C/E'])
})
