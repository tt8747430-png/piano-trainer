const ORDINALS = [
  ['2nd', 'second'],
  ['3rd', 'third'],
  ['4th', 'fourth'],
  ['5th', 'fifth'],
  ['6th', 'sixth'],
  ['7th', 'seventh'],
  ['8th', 'eighth'],
  ['9th', 'ninth'],
  ['10th', 'tenth'],
  ['11th', 'eleventh'],
  ['12th', 'twelfth'],
  ['13th', 'thirteenth'],
] as const

const OTHER_WAY = new Map<string, string>(
  ORDINALS.flatMap(([figure, word]) => [
    [figure, word],
    [word, figure],
  ]),
)

const ORDINAL = new RegExp(`\\b(?:${[...OTHER_WAY.keys()].join('|')})(?=s?\\b)`, 'gi')

export const otherOrdinals = (text: string): string =>
  text.replace(ORDINAL, (said) => OTHER_WAY.get(said.toLowerCase()) ?? said)
