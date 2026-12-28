import { PlayLabel } from '@piano/ui/music'
import { Play, Plus, Search, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  ButtonLink,
  Group,
  HeadingAction,
  HeartToggle,
  PlayButton,
  PlayToggle,
  RoundButton,
  RoundLink,
  Row,
  WideLink,
  NameHeart,
  SortButton,
  FavouriteButton,
  LearnedToggle,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Live, Show, Specimen } from '../Specimen'

const UP: 'ascending' | 'descending' = 'ascending'

export function Buttons() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Button">
        <Show title={t('shows.variants')}>
          <Button>{t('words.practise')}</Button>
          <Button variant="outline">{t('words.listen')}</Button>
          <Button variant="secondary">{t('words.open')}</Button>
          <Button variant="outline">{t('words.edit')}</Button>
          <Button variant="quiet">{t('words.skip')}</Button>
          <Button variant="ghost">{t('words.cancel')}</Button>
          <Button variant="link">{t('words.show')}</Button>
          <Button variant="destructive">{t('words.delete')}</Button>
        </Show>
        <Show title={t('shows.sizes')}>
          <Button>{t('words.practise')}</Button>
          <Button size="lg">{t('words.practise')}</Button>
          <Button size="icon" aria-label={t('words.add')}>
            <Plus aria-hidden />
          </Button>
          <Button size="icon-lg" aria-label={t('words.add')}>
            <Plus aria-hidden />
          </Button>
        </Show>
        <Show title={t('shows.icon')}>
          <Button>
            <Play data-icon="inline-start" aria-hidden />
            {t('words.practise')}
          </Button>
          <Button variant="outline">
            <Plus data-icon="inline-start" aria-hidden />
            {t('words.add')}
          </Button>
        </Show>
        <Show title={t('shows.disabled')}>
          <Button disabled>{t('words.practise')}</Button>
          <Button variant="outline" disabled>
            {t('words.listen')}
          </Button>
        </Show>
      </Specimen>
      <Specimen name="ButtonLink">
        <Show>
          <ButtonLink variant="outline" href="#ButtonLink">
            {t('words.song')}
          </ButtonLink>
        </Show>
      </Specimen>
      <Specimen name="RoundButton">
        <Show>
          <RoundButton label={t('words.search')} icon={Search} />
          <RoundButton label={t('words.add')} icon={Plus} />
          <RoundButton label={t('words.settings')} icon={Settings} disabled />
        </Show>
      </Specimen>
      <Specimen name="PlayButton">
        <Live start={false}>
          {(playing, set) => (
            <PlayButton label={t('words.listen')} playing={playing} onClick={() => set(!playing)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="PlayToggle">
        <Live start={false}>
          {(playing, set) => (
            <PlayToggle playing={playing} onClick={() => set(!playing)}>
              {t('words.chord')}
            </PlayToggle>
          )}
        </Live>
      </Specimen>
      <Specimen name="PlayLabel">
        <Live start={false}>
          {(playing, set) => (
            <Button onClick={() => set(!playing)}>
              <PlayLabel playing={playing}>{t('words.listen')}</PlayLabel>
            </Button>
          )}
        </Live>
      </Specimen>
      <Specimen name="HeartToggle">
        <Live start={true}>
          {(loved, set) => (
            <HeartToggle
              label={t('words.favourite')}
              pressed={loved}
              onToggle={() => set(!loved)}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="RoundLink">
        <Show>
          <RoundLink label={t('words.settings')} icon={Settings} render={<a href="#RoundLink" />} />
        </Show>
      </Specimen>
      <Specimen name="WideLink">
        <Show wide>
          <WideLink label={t('words.practise')} render={<a href="#WideLink" />} />
        </Show>
      </Specimen>
      <Specimen name="HeadingAction">
        <Show wide>
          <Group
            title={t('words.practice')}
            action={<HeadingAction label={t('words.edit')} onClick={() => undefined} />}
          >
            <Row title={t('words.song')} onClick={() => undefined} />
          </Group>
        </Show>
      </Specimen>
      <Specimen name="NameHeart">
        <Live start={false}>
          {(loved, set) => (
            <NameHeart label={t('words.favourite')} pressed={loved} onToggle={() => set(!loved)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="FavouriteButton">
        <Live start={true}>
          {(loved, set) => <FavouriteButton pressed={loved} onToggle={() => set(!loved)} />}
        </Live>
      </Specimen>
      <Specimen name="LearnedToggle">
        <Live start={false}>
          {(learned, set) => <LearnedToggle learned={learned} onToggle={() => set(!learned)} />}
        </Live>
      </Specimen>
      <Specimen name="SortButton">
        <Live start={UP}>
          {(way, set) => (
            <SortButton
              label={t('words.title')}
              way={way}
              onSort={() => set(way === 'ascending' ? 'descending' : 'ascending')}
            />
          )}
        </Live>
      </Specimen>
    </>
  )
}
