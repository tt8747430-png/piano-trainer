import { useTranslation } from 'react-i18next'
import { copyText, shareLink } from '@/shared/lib'
import { say } from '@piano/ui'

export function useShareLink(): (link: { title: string; path: string }) => Promise<void> {
  const { t } = useTranslation('common')
  return async (link) => {
    const shared = await shareLink(link)
    if (shared === 'copied') say(t('linkCopied'))
    if (shared === 'failed') say(t('shareFailed'))
  }
}

export function useCopyLink(): (url: string) => Promise<void> {
  const { t } = useTranslation('common')
  return async (url) => say(t((await copyText(url)) ? 'linkCopied' : 'linkNotCopied'))
}
