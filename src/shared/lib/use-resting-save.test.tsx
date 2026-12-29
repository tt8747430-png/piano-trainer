import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { useRestingSave } from './use-resting-save'

it('writes what is resting before the page goes', async () => {
  const written = vi.fn<(value: string) => void>()
  const { result } = await renderHook(() => useRestingSave(written))
  result.current.save('last words')
  window.dispatchEvent(new Event('pagehide'))
  expect(written).toHaveBeenCalledExactlyOnceWith('last words')
})
