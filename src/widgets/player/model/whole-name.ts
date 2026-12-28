const LONGEST_ON_A_LINE = 22

const joined = (line: string) => line.replaceAll(/[–-]/g, '\u2060$&\u2060')

export const onOneLine = (line: string): string => joined(line.replaceAll(' ', '\u00a0'))

export const wholeName = (name: string): string =>
  name.length > LONGEST_ON_A_LINE ? joined(name.replace(' ', '\u00a0')) : onOneLine(name)
