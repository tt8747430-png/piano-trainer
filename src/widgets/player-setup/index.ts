export {
  PLAYED_CLEFS,
  type FigureChange,
  type PlayedClef,
  type SetupChange,
  type SetupParams,
} from './model/setup-params'
export { AccompanimentRows } from './ui/AccompanimentRows'
export { SETUP_PAGE_HOOK } from './ui/dom-hooks'
export { InversionField } from './ui/InversionField'
export { PatternCard } from './ui/PatternCard'
export { PlayerSetup, type MusicPage } from './ui/PlayerSetup'
export {
  SettingsExtrasContext,
  SettingsPanelContext,
  type SettingsExtras,
  type SettingsPageRow,
} from './ui/setup-extras'
export { useSetup } from './ui/setup-context'
export { SettingsSheet } from './ui/SettingsSheet'
export { StavesSection, type RecordingOffset } from './ui/StavesSection'
export { AudioPanel } from './ui/AudioPanel'
export { AudioRecordings } from './ui/recordings/AudioRecordings'
export { PartRows } from './ui/PartRows'
export { PartsFold } from './ui/PartsFold'
export { LayoutRows } from './ui/LayoutRows'
export { MyPartRow } from './ui/MyPartRow'
export { choosesPart } from './model/my-part'
export { SongVersions } from './ui/SongVersions'
export { useVersionName, useSongVersions, type OpenedVersion } from './ui/use-song-versions'
export { PlayerPlayback } from './ui/PlayerSettings'
export { TrainerSetup } from './ui/TrainerSetup'
export { useTrainerHow } from './ui/use-trainer-how'
export { SheetLayoutTools } from './ui/SheetLayoutTools'

export { ViewPanel, ViewSection } from './ui/ViewSection'
export { EditingViewContext, OwnLayoutContext } from './model/layout-context'
