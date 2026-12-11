import { Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SHEET_SECTION_KINDS, type SheetSection as Section } from '@/shared/lib/arrangement'
import { MenuPicker, Sheet, SheetContent } from '@/shared/ui'
import { POP, SheetAct, SheetCard, SheetRow } from './sheet-parts'

export function SectionSheet({
  open,
  onOpenChange,
  section,
  canDuplicate,
  onChange,
  onDuplicate,
}: {
  open: boolean
  onOpenChange(open: boolean): void
  section: Section
  canDuplicate: boolean
  onChange(change: Partial<Section>): void
  onDuplicate(): void
}) {
  const { t } = useTranslation(['practice', 'piece'])
  const name = t(`piece:section.${section.kind}`)
  return (
    <Sheet at={{ width: 'w-95', tall: 176 }} open={open} onOpenChange={onOpenChange}>
      <SheetContent aside="end" title={name}>
        <div className="flex flex-col gap-4 lg:gap-3">
          <SheetCard>
            <SheetRow label={t('chordPlayer.section')}>
              <MenuPicker
                label={t('chordPlayer.section')}
                bare
                className={`${POP} min-w-34`}
                value={section.kind}
                options={SHEET_SECTION_KINDS.map((kind) => ({
                  value: kind,
                  label: t(`piece:section.${kind}`),
                }))}
                onChange={(kind) => onChange({ kind })}
              />
            </SheetRow>
          </SheetCard>
          {canDuplicate ? (
            <div className="flex">
              <SheetAct icon={<Copy aria-hidden className="size-5" />} onClick={onDuplicate}>
                {t('chordPlayer.duplicateSection')}
              </SheetAct>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
