import { createCn } from 'cn/config'

export const cn = createCn({
  extend: {
    classGroups: {
      rounded: [
        {
          rounded: ['control', 'card', 'window', 'menu', 'key', 'inner'],
        },
      ],
      'font-size': [{ text: ['footnote', 'subhead', 'place', 'name', 'long-title'] }],
      duration: [{ duration: ['press', 'quick', 'move'] }],
      z: [{ z: ['dock', 'bar', 'layer', 'toast'] }],
      leading: [{ leading: ['natural'] }],
      shadow: ['line-t', 'line-b', 'line-s', 'line-e', 'line-in', 'line-out'],
      'chosen-look': ['chosen-look'],
    },
    conflictingClassGroups: {
      'chosen-look': ['bg-color', 'text-color', 'ring-w', 'ring-w-inset', 'ring-color', 'shadow'],
    },
  },
})
