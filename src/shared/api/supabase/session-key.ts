export const sessionKey = (url: string): string =>
  `sb-${new URL(url).hostname.split('.')[0]}-auth-token`
