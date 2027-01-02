import type { NetResult } from '../network'

export interface OnlineSheet {
  readonly name: string
  readonly body: string
  readonly style: string
  readonly tempo: number
  readonly canEdit: boolean
  readonly revision: number
  readonly mine: boolean
}

interface OnlineContent {
  readonly body: string
  readonly style: string
  readonly tempo: number
}

export interface LivePlace {
  readonly section: number
  readonly index: number
  readonly beat: number | null
}

export interface SheetLine {
  sendPlaying(place: LivePlace | null): void
  close(): void
}

interface SheetLineEvents {
  onJoined(): void
  onChanged(revision: number): void
  onPlaying(place: LivePlace | null): void
}

export interface ChordSharePort {
  share(
    sheetKey: string,
    name: string,
    content: OnlineContent,
    canEdit: boolean,
  ): Promise<NetResult<string>>
  setAccess(id: string, canEdit: boolean): Promise<NetResult<void>>
  read(id: string): Promise<NetResult<OnlineSheet | null>>
  write(id: string, content: OnlineContent): Promise<NetResult<number>>
  open(id: string, events: SheetLineEvents): SheetLine
}
