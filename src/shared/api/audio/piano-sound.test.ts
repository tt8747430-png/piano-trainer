import { expect, it, vi } from 'vitest'
import { createPianoSound } from './piano-sound'
import { SAMPLE_SETS, SAMPLES_BASE } from './sample-files'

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
  let refused = false
  let held = new Map<string, Response>()
  const cache = {
    keys: () => Promise.resolve([...held.keys()].map((url) => ({ url: `http://x${url}` }))),
    put: (url: string, response: Response) => Promise.resolve(void held.set(url, response)),
    delete: (url: string) => Promise.resolve(held.delete(url)),
  }
  return {
    urls: () => [...held.keys()],
    hold: (url: string) => void held.set(url, new Response('note')),
    refuse: (on: boolean) => void (refused = on),
    open: () => (refused ? Promise.reject(new Error('no room')) : Promise.resolve(cache)),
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
  const storage = pretendCaches()
  vi.stubGlobal('caches', storage)
  const piano = createPianoSound({ fetchJson: () => Promise.resolve(MANIFEST), fetchFile })
  vi.unstubAllGlobals()
  const answered = async (count: number) => {
    await vi.waitFor(() => expect(answers).toHaveLength(count))
    answers[count - 1]?.()
  }
  return { piano, fetchFile, answered, storage }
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

it('says a download failed when the storage is refused, and downloads when asked again', async () => {
  const { piano, answered, storage } = pretendPiano()
  await piano.measure()
  storage.refuse(true)
  await piano.download()
  expect(piano.current()).toMatchObject({ state: 'known', downloading: false, failed: true })
  storage.refuse(false)
  const whole = piano.download()
  await answered(1)
  await answered(2)
  await whole
  expect(piano.current()).toMatchObject({ kept: 100, failed: false })
})

it('throws away notes a newer set of samples has replaced', async () => {
  const { piano, storage } = pretendPiano()
  const folder = `${SAMPLES_BASE}${SAMPLE_SETS.piano}/`
  storage.hold(`${folder}60-old.ogg`)
  storage.hold(`${folder}60.ogg`)
  await piano.measure()
  expect(storage.urls()).toEqual([`${folder}60.ogg`])
  expect(piano.current()).toMatchObject({ kept: 30, total: 100 })
})
