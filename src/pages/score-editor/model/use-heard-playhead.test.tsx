import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { TWO_BARS } from '@/features/practice/testing/performances'
import { createFakeAudio } from '@/shared/api/audio'
import { audibleHands, schedule } from '@/shared/lib/schedule'
import { ServicesProvider } from '@/shared/lib/services'
import type { Heard } from './editor-context'
import { useHeardPlayhead } from './use-heard-playhead'
import { createFakeArranger } from '@/shared/api/midi'

const B = TICKS_PER_BEAT

function withAudio() {
  const audio = createFakeAudio()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider services={{ audio, arranger: createFakeArranger(), midi: null }}>
      {children}
    </ServicesProvider>
  )
  return { audio, wrapper }
}

describe('useHeardPlayhead (ADR 0096)', () => {
  it('stands at the onset Play reached, follows its clock between them, and stays still where Play stopped short', () => {
    const { audio, wrapper } = withAudio()
    const pass = schedule(TWO_BARS, { tempo: 60, hands: audibleHands('both'), fromTick: 4 * B })
    const playing: { heard: Heard | null } = { heard: { handle: audio.play(pass.sounds, 1), pass } }
    const { result, rerender } = renderHook(({ heard }) => useHeardPlayhead(heard), {
      wrapper,
      initialProps: playing,
    })
    expect(result.current?.tick).toBe(4 * B)
    act(() => audio.setNow(1 + 1.5))
    expect(result.current?.tick).toBe(5 * B)
    expect(result.current?.clock()).toBe(5.5 * B)
    rerender({ heard: null })
    expect(result.current?.tick).toBe(5 * B)
    expect(result.current?.clock()).toBeNull()
  })

  it('is gone once Play stops at the last onset', () => {
    const { audio, wrapper } = withAudio()
    const pass = schedule(TWO_BARS, { tempo: 60, hands: audibleHands('both') })
    const last = pass.cues.at(-1)
    if (!last) throw new Error('a pass with cues')
    const playing: { heard: Heard | null } = { heard: { handle: audio.play(pass.sounds, 1), pass } }
    const { result, rerender } = renderHook(({ heard }) => useHeardPlayhead(heard), {
      wrapper,
      initialProps: playing,
    })
    act(() => audio.setNow(1 + last.at))
    expect(result.current?.tick).toBe(last.tick)
    rerender({ heard: null })
    expect(result.current).toBeNull()
  })
})
