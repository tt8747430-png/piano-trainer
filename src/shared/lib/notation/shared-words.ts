const WORDS =
  /<(note|chord) xml:id="[nc]-(\w+)-(\d+)-\d+(?:-\d+)?"[^>]*>(?:(?!<\/?\1\b)[\s\S])*?((?:<verse [\s\S]*?<\/verse>)+)/g

const noteAt = (staff: string, tick: string) =>
  new RegExp(`<(note|chord) xml:id="[nc]-${staff}-${tick}-1(?:-0)?"[^>]*>`)

export function sharedWordsAbove(upper: string, lower: string): { upper: string; lower: string } {
  if (upper.includes('<verse ')) return { upper, lower }
  let above = upper
  const below = lower.replace(
    WORDS,
    (whole: string, _kind, staff: string, tick: string, words: string) => {
      const [open, kind] = noteAt(staff, tick).exec(above) ?? []
      if (open === undefined || kind === undefined) return whole
      above = above.replace(
        open,
        open.endsWith('/>') ? `${open.slice(0, -2)}>${words}</${kind}>` : `${open}${words}`,
      )
      return whole.replace(words, '')
    },
  )
  return { upper: above, lower: below }
}
