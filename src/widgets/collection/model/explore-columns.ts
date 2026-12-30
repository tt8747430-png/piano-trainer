const COLUMNS = 'grid items-center gap-4 pr-2 pl-3'

export const EXPLORE_COLUMNS = {
  song: `${COLUMNS} grid-cols-[minmax(10rem,2fr)_minmax(8rem,1.2fr)_minmax(8rem,1.2fr)_5.5rem_2.75rem] @max-4xl/explore:[&>:nth-child(3)]:hidden @4xl/explore:grid-cols-[minmax(12.5rem,2.2fr)_minmax(0,1.2fr)_7rem_minmax(9rem,1.2fr)_5.5rem_2.75rem]`,
  pattern: `${COLUMNS} grid-cols-[minmax(10rem,2fr)_minmax(8rem,1.2fr)_minmax(8rem,1.2fr)_5.5rem_2.75rem] @max-4xl/explore:[&>:nth-child(3)]:hidden @4xl/explore:grid-cols-[minmax(12.5rem,1.6fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_minmax(9rem,1fr)_5.5rem_2.75rem]`,
} as const

export const EXPLORE_HEADINGS = {
  song: ['title', 'composerKey', 'type', 'sharedBy', 'saves'],
  pattern: ['title', 'rightHand', 'leftHand', 'sharedBy', 'saves'],
} as const
