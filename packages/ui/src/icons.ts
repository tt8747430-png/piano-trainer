import { createLucideIcon } from 'lucide-react'

export const KeysIcon = createLucideIcon('piano-keys', [
  ['rect', { x: '3', y: '5', width: '18', height: '14', rx: '2', key: 'frame' }],
  ['path', { d: 'M8 5v8M12 5v14M16 5v8', key: 'keys' }],
])

export const ScaleIcon = createLucideIcon('scale-steps', [
  ['path', { d: 'M3 18h4v-4h4v-4h4V6h6', key: 'steps' }],
])

export const ElisionIcon = createLucideIcon('elision', [
  ['path', { d: 'M2 11h7M15 11h7M7 15c2.5 3 7.5 3 10 0', key: 'joined' }],
])

export const BreathMarkIcon = createLucideIcon('breath-mark', [
  ['circle', { cx: '12.4', cy: '9.4', r: '2', fill: 'currentColor', stroke: 'none', key: 'head' }],
  ['path', { d: 'M14.2 9.4c0 3.3-1.7 5.8-4.2 7.1', key: 'tail' }],
])

export const MetronomeIcon = createLucideIcon('metronome-body', [
  ['path', { d: 'M9 3h6l4 18H5z', key: 'body' }],
  ['path', { d: 'M7.5 15h9', key: 'scale' }],
  ['path', { d: 'm12 15 5-9', key: 'arm' }],
])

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

export const SelectionBarIcon = createLucideIcon('selection-bar', [
  ['rect', { x: '3', y: '14', width: '18', height: '6', rx: '3', key: 'bar' }],
  ['path', { d: 'M7 17h.01M12 17h.01M17 17h.01M5 4h14M5 9h9', key: 'rows' }],
])

export const ViewIcon = createLucideIcon('view', [
  ['rect', { x: '3', y: '4', width: '18', height: '16', rx: '2', key: 'page' }],
  ['path', { d: 'M3 9h18M8 13h8M8 16h5', key: 'lines' }],
])

export const ToStartIcon = createLucideIcon('to-start', [
  [
    'rect',
    {
      x: '5',
      y: '5',
      width: '2.5',
      height: '14',
      rx: '1',
      fill: 'currentColor',
      stroke: 'none',
      key: 'bar',
    },
  ],
  [
    'path',
    {
      d: 'M19 6.3v11.4a1 1 0 0 1-1.5.86L9.4 13.3a1.5 1.5 0 0 1 0-2.6l8.1-5.26A1 1 0 0 1 19 6.3z',
      fill: 'currentColor',
      stroke: 'none',
      key: 'back',
    },
  ],
])
