import { useCallback, useEffect, useMemo, useState } from "react"

import { getMessages, type Language, type ThemeMode } from "../i18n"

// Written only when the visitor picks a language, so detection stays in charge until then.
const LANGUAGE_STORAGE_KEY = "ovideo.preferences.locale"
// Earlier releases saved the then-default "zh" on every visit; only "en" there was a real choice.
const LEGACY_LANGUAGE_KEY = "ovideo.preferences.language"
const THEME_STORAGE_KEY = "ovideo.preferences.theme"

/** Language a localized landing page (/zh/…) insists on, if any. */
function pageLanguage(): Language | null {
  const declared = document.documentElement.dataset.pageLang
  return declared === "en" || declared === "zh" ? declared : null
}

function storeLanguage(language: Language) {
  try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language) } catch { /* Optional persistence. */ }
}

/** The page's own language, else the visitor's choice, else the browser's, else English. */
function initialLanguage(): Language {
  if (typeof window === "undefined") return "en"
  const declared = pageLanguage()
  if (declared) return declared
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (stored === "en" || stored === "zh") return stored
    if (window.localStorage.getItem(LEGACY_LANGUAGE_KEY) === "en") return "en"
  } catch { /* Storage unavailable. */ }
  return window.navigator.language?.toLowerCase().startsWith("zh") ? "zh" : "en"
}

/** Swaps the static article below the player for the one in the interface language. */
function showArticle(language: Language) {
  const article = document.querySelector<HTMLElement>("article[data-article]")
  const spare = document.querySelector<HTMLTemplateElement>("template[data-article]")
  const next = spare?.content.firstElementChild
  if (!article || !spare || !next || spare.dataset.article !== language) return
  spare.dataset.article = article.dataset.article
  article.replaceWith(next)
  spare.content.append(article)
}

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "light"
  let stored: string | null = null
  try { stored = window.localStorage.getItem(THEME_STORAGE_KEY) } catch { /* Storage unavailable. */ }
  if (stored === "dark" || stored === "light") {
    return stored
  }
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches
  return prefersDark ? "dark" : "light"
}

// Stores language & theme preferences, mirroring them to document-level attributes.
export function usePreferences() {
  // State for language and theme
  const [language, setLanguage] = useState<Language>(() => initialLanguage())
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme())

  // Sync language to <html> and the landing article
  useEffect(() => {
    if (typeof document === "undefined") return
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en"
    showArticle(language)
  }, [language])

  // The article's "English" / "中文" link is a choice too.
  useEffect(() => {
    const remember = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("a[data-language]") : null
      const chosen = link?.dataset.language
      if (chosen === "en" || chosen === "zh") storeLanguage(chosen)
    }
    document.addEventListener("click", remember)
    return () => document.removeEventListener("click", remember)
  }, [])

  // Sync theme to <html> and localStorage
  useEffect(() => {
    if (typeof document === "undefined") return
    document.documentElement.classList.toggle("dark", theme === "dark")
    try { window.localStorage.setItem(THEME_STORAGE_KEY, theme) } catch { /* Optional persistence. */ }
  }, [theme])

  // Toggle between dark and light theme
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }, [])

  // Toggle between Chinese and English
  const toggleLanguage = useCallback(() => {
    const next = language === "zh" ? "en" : "zh"
    storeLanguage(next)
    setLanguage(next)
  }, [language])

  // Get i18n messages for current language
  const messages = useMemo(() => getMessages(language), [language])

  return {
    language,
    toggleLanguage,
    theme,
    setTheme,
    toggleTheme,
    messages,
  }
}
