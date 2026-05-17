import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import enCommon from '../../locales/en/common.json'
import zhCommon from '../../locales/zh/common.json'

export const supportedLanguages = [
  'en',
  'zh',
] as const
export type SupportedLanguage = (typeof supportedLanguages)[number]

const resources = {
  en: {
    common: enCommon,
  },
  zh: {
    common: zhCommon,
  },
} as const

const readInitialLanguage = () => {
  if (typeof window === 'undefined') {
    return 'zh'
  }
  return localStorage.getItem('app-language') ?? 'zh'
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: readInitialLanguage(),
    fallbackLng: 'zh',
    defaultNS: 'common',
    ns: ['common'],
    supportedLngs: [...supportedLanguages],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator', 'querystring'],
      lookupQuerystring: 'lng',
      lookupLocalStorage: 'app-language',
      caches: ['localStorage'],
    },
  })

export default i18n
