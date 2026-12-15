const isControl = (char: string): boolean => {
  const code = char.charCodeAt(0)
  return code < 0x20 || code === 0x7f
}

export const plainText = (text: string): string =>
  [...text]
    .filter((char) => !isControl(char))
    .join('')
    .trim()
