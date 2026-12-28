import {
  ActionMenu,
  FloatingPiece,
  FloatingPieceLink,
  FloatingPieces,
  FloatingPlayLink,
  FloatingPlayPiece,
  FloatingPlaySplit,
  PhoneMenuPanel,
  PhoneMenuRow,
  PhoneMenuRule,
  PhonePageLinks,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Archive, BookOpen, Download, Repeat, SlidersHorizontal, Turtle } from 'lucide-react'
import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { written } from '../../model/code-of'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined

const STILL = false

export function Floating() {
  const { t } = useTranslation('design')
  const menu = [{ key: 'slow', label: t('words.slower'), icon: Turtle, onSelect: nothing }]
  return (
    <>
      <Specimen name="FloatingPieces">
        <Live start={STILL} wide>
          {(playing, set) => (
            <FloatingPieces label={t('words.practice')}>
              <FloatingPiece label={t('words.loop')} caption={t('words.loop')}>
                <Repeat aria-hidden />
              </FloatingPiece>
              <FloatingPlayPiece
                label={t('words.practise')}
                playing={playing}
                onClick={() => set(!playing)}
              />
              <FloatingPiece label={t('words.settings')} caption={t('words.settings')}>
                <SlidersHorizontal aria-hidden />
              </FloatingPiece>
            </FloatingPieces>
          )}
        </Live>
      </Specimen>
      <Specimen name="FloatingPlayPiece">
        <Live start={false}>
          {(playing, set) => (
            <FloatingPieces compact label={t('words.practice')}>
              <FloatingPlayPiece
                label={t('words.practise')}
                playing={playing}
                onClick={() => set(!playing)}
              />
            </FloatingPieces>
          )}
        </Live>
      </Specimen>
      <Specimen name="FloatingPlaySplit">
        <Live start={false}>
          {(playing, set) => (
            <FloatingPieces compact label={t('words.practice')}>
              <FloatingPlaySplit
                label={t('words.practise')}
                playing={playing}
                onPlay={() => set(!playing)}
                menuLabel={t('words.actions')}
                menu={written(
                  (trigger: ReactElement) => (
                    <ActionMenu
                      label={t('words.actions')}
                      render={trigger}
                      trigger={null}
                      actions={menu}
                    />
                  ),
                  `(trigger) => (
  <ActionMenu label="${t('words.actions')}" render={trigger} trigger={null} actions={[{ key: 'slow', label: '${t('words.slower')}', icon: Turtle, onSelect: () => {} }]} />
)`,
                  ActionMenu,
                  Turtle,
                )}
              />
            </FloatingPieces>
          )}
        </Live>
      </Specimen>
      <Specimen name="FloatingPlayLink">
        <Show>
          <FloatingPieces compact label={t('words.practice')}>
            <FloatingPlayLink label={t('words.practise')} render={<a href="#FloatingPlayLink" />} />
          </FloatingPieces>
        </Show>
      </Specimen>
      <Specimen name="FloatingPieceLink">
        <Show>
          <FloatingPieces compact label={t('words.practice')}>
            <FloatingPieceLink
              label={t('words.lesson')}
              caption={t('words.lesson')}
              render={<a href="#FloatingPieceLink" />}
            >
              <BookOpen aria-hidden />
            </FloatingPieceLink>
          </FloatingPieces>
        </Show>
      </Specimen>
      <Specimen name="PhoneMenuPanel">
        <Live start={false}>
          {(open, set) => (
            <PhoneMenuPanel
              open={open}
              onOpenChange={set}
              title={t('words.song')}
              trigger={<Button variant="outline">{t('words.actions')}</Button>}
            >
              <PhoneMenuRow
                icon={SlidersHorizontal}
                label={t('words.tempo')}
                value="96"
                onClick={nothing}
              />
              <PhoneMenuRow icon={Download} label={t('words.download')} onClick={nothing} />
              <PhoneMenuRule />
              <PhoneMenuRow
                icon={Archive}
                label={t('words.archive')}
                opens={false}
                onClick={nothing}
              />
            </PhoneMenuPanel>
          )}
        </Live>
      </Specimen>
      <Specimen name="PhonePageLinks">
        <Show wide>
          <PhonePageLinks label={t('words.settings')}>
            <PhoneMenuRow
              inCard
              icon={SlidersHorizontal}
              label={t('words.tempo')}
              value="96"
              onClick={nothing}
            />
            <PhoneMenuRow inCard icon={Repeat} label={t('words.loop')} onClick={nothing} />
          </PhonePageLinks>
        </Show>
      </Specimen>
    </>
  )
}
