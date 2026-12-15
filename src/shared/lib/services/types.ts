import type { AudioOutput } from '@/shared/api/audio'
import type { ArrangerPort, MidiPort } from '@/shared/api/midi'

export interface Services {
  readonly audio: AudioOutput
  readonly midi: MidiPort | null
  readonly arranger: ArrangerPort
}
