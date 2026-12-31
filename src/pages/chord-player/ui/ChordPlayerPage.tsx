import { ShareChordSheet } from '@/features/share'
import { ChordPlayer, type ChordSheetMusic, type ChordSheetToPrint } from '@/widgets/player'
import {
  PlayableScore,
  SongPrint,
  type PrintedSheet,
  type SheetViewChoice,
} from '@/widgets/score-view'
import { useChordPlayerPage } from '../model/use-chord-player-page'

const LINES: SheetViewChoice = {
  layout: 'lines',
  chordSymbols: true,
  lyrics: false,
  hidden: [],
}

const sheetMusic = ({
  performance,
  headings,
  current,
  cursor,
  playing,
  onJump,
}: ChordSheetMusic) => (
  <PlayableScore
    sheet={{ title: '', performance, headings }}
    view={LINES}
    at={cursor ? { current, playing } : undefined}
    onJump={onJump}
  />
)

const PRINTED: PrintedSheet = {
  view: { chordSymbols: true, lyrics: false, hidden: [] },
  piano: true,
  staffNames: [],
  layout: undefined,
  laidOut: undefined,
}

const songPrint = (printed: ChordSheetToPrint) => <SongPrint {...printed} sheet={PRINTED} />

export function ChordPlayerPage() {
  const page = useChordPlayerPage()
  const { hand } = page
  return (
    <>
      {hand ? (
        <ChordPlayer
          hand={hand}
          sheetId={page.sheetId}
          name={page.name}
          routes={page.routes}
          panel={page.panel}
          onPanel={page.setPanel}
          keysShown={page.keysShown}
          onKeys={page.setKeysShown}
          show={page.show}
          onShow={page.setShow}
          onNew={page.startNew}
          onSaveAs={page.saveAs}
          onShare={page.share}
          sheetMusic={sheetMusic}
          songPrint={songPrint}
        />
      ) : null}
      {page.saved ? (
        <ShareChordSheet open={page.sharing} onOpenChange={page.setSharing} sheet={page.saved} />
      ) : null}
    </>
  )
}
