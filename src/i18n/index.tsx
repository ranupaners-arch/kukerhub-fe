import { KumoLocaleProvider } from '@cloudflare/kumo'
import { useCallback, useSyncExternalStore, type ReactNode } from 'react'
import { en } from './en'
import { id, type Messages } from './id'

export type Lang = 'id' | 'en'
export type MessageKey = keyof Messages

const DICTS: Record<Lang, Messages> = { id, en }
export const LANGS: { value: Lang; label: string }[] = [
  { value: 'id', label: 'Bahasa Indonesia' },
  { value: 'en', label: 'English' },
]
const KEY = 'kukerhub.lang'
const listeners = new Set<() => void>()
const isLang = (v: unknown): v is Lang => v === 'id' || v === 'en'
const browserLang = (): Lang => (navigator.language.toLowerCase().startsWith('id') ? 'id' : 'en')

const stored = localStorage.getItem(KEY)
let lang: Lang = isLang(stored) ? stored : browserLang()
document.documentElement.lang = lang

export const getLocale = () => (lang === 'id' ? 'id-ID' : 'en-US')

export function setLang(next: Lang) {
  lang = next
  localStorage.setItem(KEY, next)
  document.documentElement.lang = next
  listeners.forEach((l) => l())
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

function interpolate(text: string, vars?: Record<string, string | number>) {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`))
}

export function useI18n() {
  const current = useSyncExternalStore(subscribe, () => lang)
  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) => interpolate(DICTS[current][key], vars),
    [current],
  )
  return { lang: current, setLang, t }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  return (
    <KumoLocaleProvider
      translations={{
        label: { optional: t('common.optional') },
        layerDialog: { close: t('common.close'), cancel: t('common.cancel') },
      }}
    >
      {children}
    </KumoLocaleProvider>
  )
}
