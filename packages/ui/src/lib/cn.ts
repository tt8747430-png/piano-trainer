import { createCn } from 'cn/config'

export const cn = createCn({
  extend: {
    classGroups: {
      rounded: [
        {
          rounded: ['control', 'card', 'window', 'inner'],
        },
      ],
      duration: [{ duration: ['press', 'quick', 'move'] }],
      z: [
        {
          z: [
            'raised',
            'score-zone',
            'score-target',
            'score-grip',
            'score-mark',
            'score-handle',
            'under-dock',
            'dock',
            'bar',
            'cover',
            'layer',
            'over-layer',
            'toast',
          ],
        },
      ],
      leading: [{ leading: ['natural'] }],
      shadow: ['line-t', 'line-b', 'line-s', 'line-e', 'line-in', 'line-out'],
      'chosen-look': ['chosen-look', 'chosen-row', 'chosen-picture'],
      reacts: ['reacts', 'reacts-not'],
      'button-wraps': ['button-wraps'],
    },
    conflictingClassGroups: {
      'chosen-look': ['bg-color', 'text-color', 'ring-w', 'ring-w-inset', 'ring-color', 'shadow'],
      'button-wraps': ['h', 'min-h', 'min-w', 'max-w', 'py', 'shrink', 'whitespace'],
    },
  },
})
