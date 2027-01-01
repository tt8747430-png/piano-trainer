import { expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { wavFile } from '@/shared/lib/wav'
import { stretchVoice } from './stretch-voice'

it('sounds again after each stop, and the next recording takes over the closed one', async () => {
  const made = vi.spyOn(window, 'AudioWorkletNode')
  await userEvent.click(document.body)
  const context = new AudioContext()
  const heard = context.createAnalyser()
  heard.connect(context.destination)
  const loudness = () => {
    const samples = new Float32Array(heard.fftSize)
    heard.getFloatTimeDomainData(samples)
    return Math.max(...samples)
  }
  const sounding = () => expect.poll(loudness).toBeGreaterThan(0.1)
  const silent = () => expect.poll(loudness).toBeLessThan(0.001)
  const tone = Float32Array.from({ length: 44_100 * 5 }, (_, at) => Math.sin(at / 20) / 2)
  const file = URL.createObjectURL(new Blob([wavFile([tone], 44_100)]))
  const open = (name: string) => stretchVoice(context, `${file}#${name}`, heard)
  const change = () => ({ output: context.currentTime, input: 1, rate: 1, semitones: 0 })

  const first = await open('first')
  for (let round = 0; round < 2; round += 1) {
    first?.play(change())
    await sounding()
    first?.pause(context.currentTime)
    await silent()
  }
  const nodes = made.mock.instances.length
  first?.close()
  const second = await open('second')
  second?.play(change())
  await sounding()
  expect(made.mock.instances.length).toBe(nodes)
  second?.close()
  await context.close()
})
