import { Copy, Upload } from 'lucide-react'
import { expect, it, vi } from 'vitest'
import { foundActs } from './found-acts'

it('finds every act of the song menu, each export format by its own name', () => {
  const duplicate = vi.fn()
  const midi = vi.fn()
  const found = foundActs([
    { key: 'duplicate', icon: Copy, label: 'Duplicate', onSelect: duplicate },
    {
      key: 'export',
      icon: Upload,
      label: 'Export',
      items: [
        { key: 'midi', label: 'MIDI', onSelect: midi },
        { key: 'pdf', label: 'PDF', onSelect: vi.fn(), unavailable: 'The score is empty.' },
      ],
    },
    { key: 'hidden', icon: Copy, label: 'Hidden', hidden: true, onSelect: vi.fn() },
  ])
  expect(found).toMatchObject([
    { id: 'song/duplicate', label: 'Duplicate' },
    { id: 'song/export/midi', label: 'MIDI', detail: 'Export', alsoCalled: 'Export MIDI' },
    { id: 'song/export/pdf', reason: 'The score is empty.' },
  ])
  found[0]?.run()
  found[1]?.run()
  expect(duplicate).toHaveBeenCalledOnce()
  expect(midi).toHaveBeenCalledOnce()
})
