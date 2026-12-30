import type { ReactNode } from 'react'
import { expect, test } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { ShortcutsProvider, useCapWords } from '.'

test.each([
  { mac: true, said: ['⌫', '⌦', 'Space'] },
  { mac: false, said: ['Backspace', 'Delete', 'Space'] },
])(
  'the two delete keys are named as the keyboard prints them, mac: $mac',
  async ({ mac, said }) => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ShortcutsProvider mac={mac}>{children}</ShortcutsProvider>
    )
    const { result } = await renderHook(() => useCapWords(), { wrapper })
    expect(['Backspace', 'Delete', 'Space'].map(result.current)).toEqual(said)
  },
)
