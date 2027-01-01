import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { ServicesProvider } from '@/shared/lib/services'
import { midi } from '@piano/music'
import { useHeldKeys } from './use-held-keys'

function Held() {
  return <p>Held: {[...useHeldKeys()].join(' ') || 'none'}</p>
}

it('holds a key under one keyboard’s pedal when another keyboard’s pedal is let go', async () => {
  const keyboard = pretendKeyboard()
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: keyboard.port,
        arranger: createWebArranger(),
      }}
    >
      <Held />
    </ServicesProvider>,
  )
  keyboard.pedal('sustain', true, 'Upper')
  keyboard.press(midi(60))
  keyboard.lift(midi(60))
  keyboard.pedal('sustain', true, 'Lower')
  keyboard.pedal('sustain', false, 'Lower')
  await new Promise((done) => setTimeout(done, 300))
  await expect.element(page.getByText('Held: 60')).toBeVisible()
  keyboard.pedal('sustain', false, 'Upper')
  await expect.element(page.getByText('Held: none')).toBeVisible()
})
