import { expect, it, vi } from 'vitest'
import { createPianoSound } from './piano-sound'

const sample = (midi: number, bytes: number) => ({
  file: `${midi}.ogg`,
  midi,
  layer: 'soft',
  bytes,
  tune: 0,
})
const MANIFEST = {
  instrument: 'piano',
  set: 'Grand',
  licence: 'CC-BY-3.0',
  layers: [{ name: 'soft', upTo: 127 }],
  samples: [sample(60, 30), sample(72, 70)],
}

function pretendCaches() {
  let held = new Map<string, Response>()
  const cache = {
    keys: () => Promise.resolve([...held.keys()].map((url) => ({ url: `http://x${url}` }))),
    put: (url: string, response: Response) => Promise.resolve(void held.set(url, response)),
  }
  return {
    open: () => Promise.resolve(cache),
    delete: () => {
      held = new Map()
      return Promise.resolve(true)
    },
  }
}

function pretendPiano() {
  const answers: (() => void)[] = []
  const fetchFile = vi.fn(
    () => new Promise<Response>((answer) => answers.push(() => answer(new Response('note')))),
  )
  vi.stubGlobal('caches', pretendCaches())
  const piano = createPianoSound({ fetchJson: () => Promise.resolve(MANIFEST), fetchFile })
  vi.unstubAllGlobals()
  const answered = async (count: number) => {
    await vi.waitFor(() => expect(answers).toHaveLength(count))
    answers[count - 1]?.()
  }
  return { piano, fetchFile, answered }
}

it('downloads once, however often it is asked and measured meanwhile', async () => {
  const { piano, fetchFile, answered } = pretendPiano()
  const whole = piano.download()
  await piano.download()
  await answered(1)
  await vi.waitFor(() => expect(piano.current()).toMatchObject({ kept: 30, downloading: true }))
  await piano.measure()
  expect(piano.current()).toMatchObject({ kept: 30, downloading: true })
  await answered(2)
  await whole
  expect(piano.current()).toMatchObject({ kept: 100, total: 100, downloading: false })
  expect(fetchFile).toHaveBeenCalledTimes(2)
})

it('stops the download when the samples are removed', async () => {
  const { piano, fetchFile, answered } = pretendPiano()
  const stopped = piano.download()
  await answered(1)
  await vi.waitFor(() => expect(fetchFile).toHaveBeenCalledTimes(2))
  await piano.remove()
  await answered(2)
  await stopped
  await piano.measure()
  expect(piano.current()).toMatchObject({ kept: 0, downloading: false, failed: false })
})
