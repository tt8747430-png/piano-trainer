export const search = {
  title: 'Search',
  field: 'Search everything',
  placeholder: 'Songs, chords, scales, lessons…',
  none: 'No results for “{{query}}”',
  noneHint:
    'Check the spelling, or try a song’s title, a chord like Cmaj7 or a scale like D minor.',
  keys: { label: 'Keys', move: 'Move', open: 'Open', close: 'Close' },
  clear: 'Clear search',
  archived: 'Archived',
  recent: 'Recent searches',
  clearRecent: 'Clear',
  suggested: 'Suggestions',
  hint: 'Up and down move through the results, Enter opens one, Escape closes.',
  everywhere: 'Search everywhere',
  groups: {
    practice: 'Practice',
    songs: 'Songs',
    folders: 'Playlists',
    lessons: 'Lessons',
  },
} as const
