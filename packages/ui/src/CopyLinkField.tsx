import { Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from './primitives/button'

export function CopyLinkField({ url, onCopy }: { url: string; onCopy: () => void }) {
  const { t } = useTranslation('songs')
  return (
    <div className="flex min-h-14 items-center gap-2 rounded-control bg-muted pr-1.5 pl-4">
      <span className="min-w-0 flex-1 truncate text-muted-foreground select-text">{url}</span>
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 rounded-control"
        aria-label={t('public.copyLink')}
        title={t('public.copyLink')}
        onClick={onCopy}
      >
        <Copy aria-hidden />
      </Button>
    </div>
  )
}
