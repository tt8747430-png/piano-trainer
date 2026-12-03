import { createLucideIcon } from 'lucide-react'

/**
 * Solo (the canvas's `SOLOS`; Flat's instruments sheet): an S in a ring, the one glyph for hearing a
 * part alone wherever a part's level is set.
 */
export const SoloIcon = createLucideIcon('solo', [
  ['circle', { cx: '12', cy: '12', r: '9.5', key: 'ring' }],
  [
    'path',
    {
      d: 'M14.6 9.2c-.5-.8-1.4-1.2-2.6-1.2-1.5 0-2.6.8-2.6 2s1 1.6 2.6 2c1.7.4 2.8.9 2.8 2.2s-1.2 2-2.8 2c-1.3 0-2.3-.5-2.8-1.4',
      key: 's',
    },
  ],
])
