const JOINED = '\u2060$&\u2060'

export const unbroken = (text: string): string =>
  text
    .replace(/ (?=[–—] )/g, '\u00a0')
    .replace(/(?<=(?<!\p{L})\p{Lu}\.) (?=\p{Lu})/gu, '\u00a0')
    .replace(/(?<=\d) (?=[♭♯𝄫]?\d)/gu, '\u00a0')
    .replace(/(?<=\d)[-–](?=\d)/g, JOINED)
    .replace(
      /(?<=\p{L})-(?=(?:дубль-)?(?:диез|бемоль|бекар)|(?:double-)?(?:sharp|flat|natural)\b)/gu,
      JOINED,
    )
