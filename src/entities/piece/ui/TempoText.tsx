import { useTempoText } from './use-tempo-text'

export function TempoText({ piece }: { piece: Parameters<typeof useTempoText>[0] }) {
  return useTempoText(piece)
}
