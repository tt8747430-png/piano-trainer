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
      z: [{ z: ['raised', 'under-dock', 'dock', 'bar', 'layer', 'toast'] }],
      leading: [{ leading: ['natural'] }],
      shadow: ['line-t', 'line-b', 'line-s', 'line-e', 'line-in', 'line-out'],
      'chosen-look': ['chosen-look'],
      reacts: ['reacts', 'reacts-not'],
      'button-wraps': ['button-wraps'],
    },
    conflictingClassGroups: {
      'chosen-look': ['bg-color', 'text-color', 'ring-w', 'ring-w-inset', 'ring-color', 'shadow'],
      'button-wraps': ['h', 'min-h', 'min-w', 'max-w', 'py', 'shrink', 'whitespace'],
    },
  },
})
