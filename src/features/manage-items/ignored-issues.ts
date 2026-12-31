import type { PieceId, PiecesStore } from '@/entities/piece'

export function setIssueIgnored(
  store: PiecesStore,
  pieceId: PieceId,
  issue: string,
  ignored: boolean,
): void {
  store.setState((state) => {
    const { ignoredIssues = {}, ...rest } = state
    const { [pieceId]: was = [], ...others } = ignoredIssues
    const without = was.filter((each) => each !== issue)
    const next = ignored ? [...without, issue] : without
    const all = next.length > 0 ? { ...others, [pieceId]: next } : others
    return Object.keys(all).length > 0 ? { ...rest, ignoredIssues: all } : rest
  }, true)
}
