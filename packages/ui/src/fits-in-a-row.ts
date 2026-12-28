const IN_A_ROW = 4
const LETTERS = 20

export const fitsInARow = (options: readonly { readonly label: string }[]): boolean =>
  options.length <= IN_A_ROW &&
  options.reduce((sum, option) => sum + option.label.length, 0) <= LETTERS
