export interface SearchQuery {
  readonly text: string
  readonly played: boolean
}

export const withChord = ({ text, played }: SearchQuery, symbol: string): SearchQuery => ({
  text: played && text !== '' ? `${text} ${symbol}` : symbol,
  played: true,
})

export const withoutLast = (query: SearchQuery): SearchQuery =>
  query.played ? { text: query.text.split(' ').slice(0, -1).join(' '), played: true } : query
