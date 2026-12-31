import { NotationsPanel } from './NotationsPanel'
import { NotesPanel } from './NotesPanel'
import { PaletteSheet } from './PaletteSheet'

type PaletteProps =
  | { place: 'left'; aside?: boolean; onShow?: () => void }
  | { place: 'right' | 'side'; open: boolean; onOpen: (open: boolean) => void }
  | { place: 'foot'; open: boolean; onOpen: (open: boolean) => void; oneRow?: boolean }

export function Palette(props: PaletteProps) {
  switch (props.place) {
    case 'left':
      return <NotesPanel aside={props.aside ?? false} onShow={props.onShow} />
    case 'right':
      return <NotationsPanel open={props.open} onOpen={props.onOpen} />
    case 'side':
      return <PaletteSheet docked folded={!props.open} onFold={(folded) => props.onOpen(!folded)} />
    case 'foot':
      return (
        <PaletteSheet
          folded={!props.open}
          onFold={(folded) => props.onOpen(!folded)}
          oneRow={props.oneRow ?? false}
        />
      )
  }
}
