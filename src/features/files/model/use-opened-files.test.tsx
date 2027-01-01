import { StrictMode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useOpenedFiles } from './use-opened-files'

type Queue = NonNullable<Window['launchQueue']>
type Consumer = Parameters<Queue['setConsumer']>[0]

afterEach(() => vi.unstubAllGlobals())

it('reads the files the installed app was opened with, and nothing for a plain launch', async () => {
  const minuet = new File(['<score-partwise/>'], 'minuet.musicxml')
  const launches: Parameters<Consumer>[0][] = [
    {},
    { files: [{ name: 'minuet.musicxml', getFile: () => Promise.resolve(minuet) }] },
  ]
  vi.stubGlobal('launchQueue', {
    setConsumer: (consumer: Consumer) => launches.splice(0).forEach(consumer),
  })
  const onFiles = vi.fn()
  await renderHook(() => useOpenedFiles(onFiles), { wrapper: StrictMode })
  await expect.poll(() => onFiles.mock.calls).toEqual([[[minuet]]])
})
