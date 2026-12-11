import { createCn } from 'cn/config'

export const cn = createCn({
  extend: {
    classGroups: {
      rounded: [
        {
          rounded: [
            'control',
            'card',
            'sheet',
            'menu',
            'pill',
            'keys',
            'key-black',
            'key-white',
            'thumb',
            'tile',
            'mark',
          ],
        },
      ],
      'font-size': [{ text: ['footnote', 'subhead', 'place', 'name'] }],
      duration: [{ duration: ['quick', 'move'] }],
      z: [{ z: ['dock', 'bar', 'layer', 'toast'] }],
      leading: [{ leading: ['natural'] }],
    },
  },
})
