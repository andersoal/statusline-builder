import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { detectLang, makeTranslate, storeLang, type Lang, type Translate } from './i18n'

interface LangValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: Translate
}

const LangContext = createContext<LangValue | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang)

  // Covers the detected language too, not just a later switch — assistive tech
  // and in-browser translation both read this attribute.
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<LangValue>(
    () => ({
      lang,
      t: makeTranslate(lang),
      setLang: (next) => {
        setLangState(next)
        storeLang(next)
      },
    }),
    [lang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang(): LangValue {
  const value = useContext(LangContext)
  if (!value) throw new Error('useLang must be used inside LangProvider')
  return value
}
