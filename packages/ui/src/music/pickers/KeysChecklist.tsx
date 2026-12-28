import { useKeyName } from '../../lib/use-key-name'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keySignature, signatureKey, type Key } from '@piano/music'
import { Button } from '../../primitives/button'
import { Row } from '../../Row'
import { Sheet, SheetContent, SheetTrigger } from '../../Sheet'

const SIGNATURES: readonly number[] = [0, 1, 2, 3, 4, 5, 6, 7, -1, -2, -3, -4, -5, -6, -7]

export function KeysChecklist({
  label,
  value,
  onChange,
}: {
  label: string
  value: readonly Key[]
  onChange: (keys: Key[]) => void
}) {
  const { t } = useTranslation('common')
  const name = useKeyName()
  const [open, setOpen] = useState(false)
  const chosen = new Set(value.map(keySignature))
  const [draft, setDraft] = useState<ReadonlySet<number>>(chosen)
  const turn = (count: number, on: boolean) => {
    const next = new Set(draft)
    if (on) next.add(count)
    else next.delete(count)
    setDraft(next)
  }
  return (
    <div>
      <Sheet
        laptop="popover"
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(new Set(value.map(keySignature)))
          setOpen(next)
        }}
      >
        <Row
          as="select"
          title={label}
          value={t('picker.chosen', { count: chosen.size, total: SIGNATURES.length })}
          render={<SheetTrigger />}
        />
        <SheetContent
          title={label}
          footer={
            <Button
              className="w-full"
              disabled={draft.size === 0}
              onClick={() => {
                onChange(
                  SIGNATURES.filter((count) => draft.has(count)).map((count) =>
                    signatureKey(count, false),
                  ),
                )
                setOpen(false)
              }}
            >
              {t('picker.apply')}
            </Button>
          }
        >
          <div className="flex gap-4 pb-2">
            <Button
              variant="link"
              className="px-0 text-link"
              onClick={() => setDraft(new Set(SIGNATURES))}
            >
              {t('picker.selectAll')}
            </Button>
            <Button variant="link" className="px-0 text-link" onClick={() => setDraft(new Set())}>
              {t('picker.clearAll')}
            </Button>
          </div>
          <ul className="card rows-hairline overflow-hidden">
            {SIGNATURES.map((count) => (
              <li key={count}>
                <Row
                  as="check"
                  title={t('picker.keyPair', {
                    major: name(signatureKey(count, false)),
                    minor: name(signatureKey(count, true)),
                  })}
                  checked={draft.has(count)}
                  onCheckedChange={(on) => turn(count, on)}
                />
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </div>
  )
}
